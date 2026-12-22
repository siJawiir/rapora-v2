"use server";

import { revalidatePath } from "next/cache";
import { isEarlyChildhoodScope } from "@/config/education-levels";
import {
  createGraduationBatchSchema,
  updateBatchStatusSchema,
  updateGraduateSchema,
} from "@/features/graduation/schemas/graduation.schemas";
import { buildDocumentCode } from "@/features/graduation/utils/promotion-engine";
import { ActionError, createPermissionAction } from "@/server/actions/safe-action";
import { PERMISSIONS } from "@/server/authz/permissions";
import { prisma, recordAuditLog } from "@/server/db/prisma";
import { notifyUsers } from "@/server/notifications/dispatch";

const gradAction = createPermissionAction(PERMISSIONS.GRADUATION_MANAGE);

export const createGraduationBatchAction = gradAction
  .inputSchema(createGraduationBatchSchema)
  .action(async ({ parsedInput, ctx }) => {
    const [school, academicYear, enrollments] = await Promise.all([
      prisma.school.findUniqueOrThrow({
        where: { id: ctx.schoolId },
        select: { level: true },
      }),
      prisma.academicYear.findFirst({
        where: { id: parsedInput.academicYearId, schoolId: ctx.schoolId },
      }),
      prisma.enrollment.findMany({
        where: {
          schoolId: ctx.schoolId,
          academicYearId: parsedInput.academicYearId,
          status: { in: ["ACTIVE", "COMPLETED"] },
          classGroup: { gradeLevel: { isFinal: true } },
        },
        include: {
          classGroup: { include: { gradeLevel: { select: { phase: true } } } },
          reportCards: {
            orderBy: { createdAt: "desc" },
            take: 1,
            include: { subjects: { select: { finalScore: true } } },
          },
        },
      }),
    ]);

    if (!academicYear) {
      throw new ActionError("Tahun ajaran tidak ditemukan.");
    }
    if (enrollments.length === 0) {
      throw new ActionError("Tidak ada siswa aktif di rombel tingkat akhir pada tahun ajaran ini.");
    }

    const gradDate = parsedInput.graduationDate
      ? new Date(`${parsedInput.graduationDate}T00:00:00.000Z`)
      : new Date();
    const docYear = academicYear.endYear;

    const batch = await prisma.$transaction(async (tx) => {
      const created = await tx.graduationBatch.create({
        data: {
          schoolId: ctx.schoolId,
          academicYearId: academicYear.id,
          name: parsedInput.name,
          criteria: { minAttendancePercent: parsedInput.minAttendancePercent },
          graduationDate: gradDate,
          status: "DRAFT",
        },
      });

      const isPaud = isEarlyChildhoodScope(
        school.level,
        enrollments[0]?.classGroup.gradeLevel.phase
      );
      const prefix = isPaud ? "STTB" : "SKL";

      await tx.graduate.createMany({
        data: enrollments.map((enr) => {
          const rc = enr.reportCards.at(0);
          const scores = (rc?.subjects ?? [])
            .map((s) => (s.finalScore !== null ? Number(s.finalScore) : null))
            .filter((n): n is number => n !== null);
          const avg =
            scores.length > 0
              ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 100) / 100
              : null;

          return {
            batchId: created.id,
            studentId: enr.studentId,
            result: "GRADUATED",
            finalAverage: avg,
            sklNumber: buildDocumentCode(prefix, docYear, `${created.id.slice(0, 2)}${enr.studentId}`),
          };
        }),
      });

      return created;
    });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "CREATE_GRADUATION_BATCH",
      entityType: "GraduationBatch",
      entityId: batch.id,
      after: { name: batch.name, candidateCount: enrollments.length },
    });

    revalidatePath("/app/graduation");
    return { batchId: batch.id, candidateCount: enrollments.length };
  });

export const updateGraduateAction = gradAction
  .inputSchema(updateGraduateSchema)
  .action(async ({ parsedInput, ctx }) => {
    const existing = await prisma.graduate.findFirst({
      where: { id: parsedInput.graduateId, batch: { schoolId: ctx.schoolId } },
    });
    if (!existing) {
      throw new ActionError("Data kandidat kelulusan tidak ditemukan.");
    }

    const updated = await prisma.graduate.update({
      where: { id: existing.id },
      data: {
        result: parsedInput.result,
        sklNumber:
          parsedInput.sklNumber && parsedInput.sklNumber.length > 0
            ? parsedInput.sklNumber
            : existing.sklNumber,
        diplomaNumber: parsedInput.diplomaNumber ?? null,
        nextSchool: parsedInput.nextSchool ?? null,
        notes: parsedInput.notes ?? null,
      },
    });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "UPDATE_GRADUATE",
      entityType: "Graduate",
      entityId: updated.id,
      after: { result: updated.result, sklNumber: updated.sklNumber },
    });

    revalidatePath("/app/graduation");
    return { id: updated.id };
  });

export const updateBatchStatusAction = gradAction
  .inputSchema(updateBatchStatusSchema)
  .action(async ({ parsedInput, ctx }) => {
    const batch = await prisma.graduationBatch.findFirst({
      where: { id: parsedInput.batchId, schoolId: ctx.schoolId },
      include: { graduates: true },
    });
    if (!batch) {
      throw new ActionError("Batch kelulusan tidak ditemukan.");
    }

    const graduatedRows = batch.graduates.filter((g) => g.result === "GRADUATED");
    const graduatedStudentIds = graduatedRows.map((g) => g.studentId);

    await prisma.$transaction(async (tx) => {
      await tx.graduationBatch.update({
        where: { id: batch.id },
        data: {
          status: parsedInput.status,
          announcementAt: parsedInput.status === "ANNOUNCED" ? new Date() : batch.announcementAt,
        },
      });

      if (
        graduatedStudentIds.length > 0 &&
        (parsedInput.status === "FINALIZED" || parsedInput.status === "ANNOUNCED")
      ) {
        await tx.student.updateMany({
          where: { id: { in: graduatedStudentIds }, schoolId: ctx.schoolId },
          data: { status: "GRADUATED" },
        });
        await tx.enrollment.updateMany({
          where: {
            studentId: { in: graduatedStudentIds },
            academicYearId: batch.academicYearId,
            status: "ACTIVE",
          },
          data: { status: "COMPLETED" },
        });

        for (const grad of graduatedRows) {
          await tx.alumniProfile.upsert({
            where: { studentId: grad.studentId },
            update: grad.nextSchool ? { institution: grad.nextSchool } : {},
            create: {
              studentId: grad.studentId,
              institution: grad.nextSchool ?? null,
            },
          });
        }
      }
    });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "UPDATE_GRADUATION_BATCH_STATUS",
      entityType: "GraduationBatch",
      entityId: batch.id,
      before: { status: batch.status },
      after: { status: parsedInput.status, graduatedCount: graduatedStudentIds.length },
    });

    if (parsedInput.status === "ANNOUNCED" && graduatedStudentIds.length > 0) {
      const studentsWithGuardians = await prisma.student.findMany({
        where: { id: { in: graduatedStudentIds }, schoolId: ctx.schoolId },
        select: {
          userId: true,
          guardians: { select: { guardian: { select: { userId: true } } } },
        },
      });
      const recipientIds: (string | null)[] = [];
      for (const s of studentsWithGuardians) {
        recipientIds.push(s.userId);
        for (const sg of s.guardians) recipientIds.push(sg.guardian.userId);
      }
      await notifyUsers({
        schoolId: ctx.schoolId,
        userIds: recipientIds,
        excludeUserId: ctx.userId,
        type: "GRADUATION_ANNOUNCED",
        title: `Pengumuman Kelulusan: ${batch.name}`,
        body: "Selamat! Pengumuman kelulusan telah resmi diterbitkan oleh sekolah.",
        link: "/portal",
      });
    }

    revalidatePath("/app/graduation");
    revalidatePath("/app/students");
    return { status: parsedInput.status };
  });
