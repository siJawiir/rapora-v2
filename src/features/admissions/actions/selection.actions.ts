"use server";

import { revalidatePath } from "next/cache";
import type { Prisma } from "@/generated/prisma/client";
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

const CHUNK_SIZE = 15;

async function runInChunks<T>(
  items: readonly T[],
  fn: (item: T) => Promise<unknown>
): Promise<void> {
  for (let i = 0; i < items.length; i += CHUNK_SIZE) {
    await Promise.all(items.slice(i, i + CHUNK_SIZE).map(fn));
  }
}

export const runAutoSelectionAction = manageAction
  .inputSchema(runSelectionSchema)
  .action(async ({ parsedInput, ctx }) => {
    const period = await prisma.admissionPeriod.findFirst({
      where: { id: parsedInput.periodId, schoolId: ctx.schoolId },
      include: { tracks: { orderBy: { createdAt: "asc" } } },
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

    const appsByTrack = new Map<string, typeof verifiedApps>();
    for (const app of verifiedApps) {
      const list = appsByTrack.get(app.trackId);
      if (list) list.push(app);
      else appsByTrack.set(app.trackId, [app]);
    }

    const updates: {
      id: string;
      rank: number;
      score: number;
      nextStatus: "ACCEPTED" | "WAITLISTED";
    }[] = [];
    const logs: Prisma.AdmissionStatusLogCreateManyInput[] = [];
    let acceptedCount = 0;
    let waitlistedCount = 0;

    for (const track of period.tracks) {
      const trackApps = appsByTrack.get(track.id) ?? [];
      if (trackApps.length === 0) continue;
      const appById = new Map(trackApps.map((a) => [a.id, a]));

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

        updates.push({ id: item.id, rank: item.rank, score: item.score, nextStatus });
        const currentApp = appById.get(item.id);
        if (currentApp && currentApp.status !== nextStatus) {
          logs.push({
            applicationId: item.id,
            fromStatus: currentApp.status,
            toStatus: nextStatus,
            actorId: ctx.userId,
            note: `Hasil seleksi otomatis (${track.name}, Peringkat #${item.rank}).`,
          });
        }
      }
    }

    await prisma.$transaction(async (tx) => {
      await runInChunks(updates, (u) =>
        tx.admissionApplication.update({
          where: { id: u.id },
          data: { rank: u.rank, score: u.score, status: u.nextStatus },
        })
      );
      if (logs.length > 0) {
        await tx.admissionStatusLog.createMany({ data: logs });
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
