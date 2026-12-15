"use server";

import { revalidatePath } from "next/cache";
import { parseAchievementScore } from "@/features/admissions/repositories/admissions-public.repository";
import {
  convertApplicantSchema,
  runSelectionSchema,
} from "@/features/admissions/schemas/admission.schemas";
import { convertApplicantToStudent } from "@/features/admissions/services/applicant-conversion.service";
import { rankTrackApplicants } from "@/features/admissions/utils/admission-helpers";
import {
  ActionError,
  createAnyPermissionAction,
  createPermissionAction,
} from "@/server/actions/safe-action";
import { PERMISSIONS } from "@/server/authz/permissions";
import { prisma, recordAuditLog } from "@/server/db/prisma";

const manageAction = createPermissionAction(PERMISSIONS.ADMISSION_MANAGE);
const convertAction = createAnyPermissionAction([
  PERMISSIONS.ADMISSION_MANAGE,
  PERMISSIONS.STUDENT_MANAGE,
]);

export const runAutoSelectionAction = manageAction
  .inputSchema(runSelectionSchema)
  .action(async ({ parsedInput, ctx }) => {
    const period = await prisma.admissionPeriod.findFirst({
      where: { id: parsedInput.periodId, schoolId: ctx.schoolId },
      include: {
        tracks: { orderBy: { createdAt: "asc" } },
      },
    });
    if (!period) {
      throw new ActionError("Periode SPMB tidak ditemukan.");
    }

    const verifiedApps = await prisma.admissionApplication.findMany({
      where: {
        schoolId: ctx.schoolId,
        periodId: period.id,
        status: { in: ["VERIFIED", "ACCEPTED", "WAITLISTED"] },
      },
      select: {
        id: true,
        trackId: true,
        distanceMeters: true,
        birthDate: true,
        submittedAt: true,
        createdAt: true,
        studentData: true,
        status: true,
      },
    });

    if (verifiedApps.length === 0) {
      throw new ActionError("Belum ada pendaftar berstatus Terverifikasi untuk diseleksi.");
    }

    let acceptedCount = 0;
    let waitlistedCount = 0;

    await prisma.$transaction(async (tx) => {
      for (const track of period.tracks) {
        const trackApps = verifiedApps.filter((a) => a.trackId === track.id);
        if (trackApps.length === 0) continue;

        const ranked = rankTrackApplicants(
          track.type,
          track.quotaCount ?? period.capacity,
          trackApps.map((a) => ({
            id: a.id,
            distanceMeters: a.distanceMeters,
            birthDateMs: a.birthDate.getTime(),
            achievementScore: parseAchievementScore(a.studentData),
            submittedAtMs: (a.submittedAt ?? a.createdAt).getTime(),
          }))
        );

        for (const item of ranked) {
          const nextStatus = item.accepted ? "ACCEPTED" : "WAITLISTED";
          if (item.accepted) acceptedCount += 1;
          else waitlistedCount += 1;

          const currentApp = trackApps.find((a) => a.id === item.id);
          await tx.admissionApplication.update({
            where: { id: item.id },
            data: {
              rank: item.rank,
              score: item.score,
              status: nextStatus,
            },
          });

          if (currentApp && currentApp.status !== nextStatus) {
            await tx.admissionStatusLog.create({
              data: {
                applicationId: item.id,
                fromStatus: currentApp.status,
                toStatus: nextStatus,
                actorId: ctx.userId,
                note: `Hasil seleksi otomatis (${track.name}, Peringkat #${item.rank}).`,
              },
            });
          }
        }
      }

      if (period.status === "OPEN" || period.status === "CLOSED") {
        await tx.admissionPeriod.update({
          where: { id: period.id },
          data: { status: "SELECTION" },
        });
      }
    });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "RUN_SPMB_AUTO_SELECTION",
      entityType: "AdmissionPeriod",
      entityId: period.id,
      after: { acceptedCount, waitlistedCount },
    });

    revalidatePath("/app/admissions");
    return { acceptedCount, waitlistedCount };
  });

export const convertApplicantAction = convertAction
  .inputSchema(convertApplicantSchema)
  .action(async ({ parsedInput, ctx }) => {
    const result = await convertApplicantToStudent({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      applicationId: parsedInput.applicationId,
      classGroupId: parsedInput.classGroupId ?? undefined,
      nis: parsedInput.nis ?? undefined,
      createGuardianAccount: parsedInput.createGuardianAccount,
    });

    revalidatePath("/app/admissions");
    revalidatePath("/app/students");
    return result;
  });
