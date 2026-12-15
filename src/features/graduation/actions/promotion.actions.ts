"use server";

import { revalidatePath } from "next/cache";
import { isEarlyChildhoodScope } from "@/config/education-levels";
import {
  finalizePromotionsSchema,
  generatePromotionProposalsSchema,
  updatePromotionDecisionSchema,
} from "@/features/graduation/schemas/graduation.schemas";
import {
  evaluatePromotionCandidate,
  suggestNextGradeLevel,
} from "@/features/graduation/utils/promotion-engine";
import {
  ActionError,
  createAnyPermissionAction,
  createPermissionAction,
} from "@/server/actions/safe-action";
import { hasPermission, PERMISSIONS } from "@/server/authz/permissions";
import { prisma, recordAuditLog } from "@/server/db/prisma";

const proposeAction = createAnyPermissionAction([
  PERMISSIONS.PROMOTION_PROPOSE,
  PERMISSIONS.PROMOTION_FINALIZE,
]);

function assertClassAccess(
  ctx: { permissions: readonly string[]; homeroomClassGroupIds?: readonly string[] },
  classGroupId: string
): void {
  if (hasPermission(ctx, PERMISSIONS.PROMOTION_FINALIZE)) return;
  if (!ctx.homeroomClassGroupIds?.includes(classGroupId)) {
    throw new ActionError("Anda hanya dapat mengelola kenaikan kelas untuk rombel perwalian Anda.");
  }
}

export const generatePromotionProposalsAction = proposeAction
  .inputSchema(generatePromotionProposalsSchema)
  .action(async ({ parsedInput, ctx }) => {
    assertClassAccess(ctx, parsedInput.classGroupId);

    const [school, classGroup, gradeLevels, enrollments] = await Promise.all([
      prisma.school.findUniqueOrThrow({
        where: { id: ctx.schoolId },
        select: { level: true },
      }),
      prisma.classGroup.findFirst({
        where: {
          id: parsedInput.classGroupId,
          schoolId: ctx.schoolId,
          academicYearId: parsedInput.academicYearId,
        },
        include: { gradeLevel: true },
      }),
      prisma.gradeLevel.findMany({
        where: { schoolId: ctx.schoolId },
        orderBy: { order: "asc" },
        select: { id: true, name: true, numericLevel: true, phase: true, isFinal: true, order: true },
      }),
      prisma.enrollment.findMany({
        where: {
          schoolId: ctx.schoolId,
          academicYearId: parsedInput.academicYearId,
          classGroupId: parsedInput.classGroupId,
          status: { in: ["ACTIVE", "COMPLETED"] },
        },
        include: {
          reportCards: {
            orderBy: { createdAt: "desc" },
            take: 1,
            include: { subjects: { select: { finalScore: true, predicate: true, kkm: true } } },
          },
        },
      }),
    ]);

    if (!classGroup) {
      throw new ActionError("Rombel tidak ditemukan pada tahun ajaran ini.");
    }
    if (classGroup.gradeLevel.isFinal) {
      throw new ActionError("Rombel tingkat akhir diproses melalui tab Kelulusan, bukan Kenaikan Kelas.");
    }

    const nextGrade = suggestNextGradeLevel(classGroup.gradeLevel.order, gradeLevels);
    const isPaud = isEarlyChildhoodScope(school.level, classGroup.gradeLevel.phase);

    let generated = 0;
    for (const enr of enrollments) {
      const existing = await prisma.promotionDecision.findUnique({
        where: {
          academicYearId_studentId: {
            academicYearId: parsedInput.academicYearId,
            studentId: enr.studentId,
          },
        },
      });
      if (existing?.status === "FINALIZED") continue;

      const rc = enr.reportCards.at(0);
      const subjects = rc?.subjects ?? [];
      const scores = subjects
        .map((s) => (s.finalScore !== null ? Number(s.finalScore) : null))
        .filter((n): n is number => n !== null);
      const avgScore =
        scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : null;
      const belowKktp = subjects.filter(
        (s) => s.finalScore !== null && s.kkm !== null && Number(s.finalScore) < Number(s.kkm)
      ).length;
      const totalAbsent = rc
        ? (rc.sickDays ?? 0) + (rc.permitDays ?? 0) + (rc.absentDays ?? 0)
        : null;
      const attendancePercent = totalAbsent !== null ? Math.max(0, 100 - totalAbsent) : null;

      const evaluation = evaluatePromotionCandidate({
        isEarlyChildhood: isPaud,
        attendancePercent,
        averageScore: avgScore,
        belowKktpCount: belowKktp,
        predicates: subjects.map((s) => s.predicate ?? ""),
        minAttendancePercent: parsedInput.minAttendancePercent,
        maxBelowKktp: parsedInput.maxBelowKktp,
      });

      await prisma.promotionDecision.upsert({
        where: {
          academicYearId_studentId: {
            academicYearId: parsedInput.academicYearId,
            studentId: enr.studentId,
          },
        },
        update: {
          enrollmentId: enr.id,
          proposed: evaluation.proposed,
          decision: existing?.decision ?? evaluation.proposed,
          toGradeLevelId:
            (existing?.decision ?? evaluation.proposed) === "RETAINED"
              ? classGroup.gradeLevelId
              : (nextGrade?.id ?? null),
          reasons: { needsDiscussion: evaluation.needsDiscussion, reasons: evaluation.reasons },
        },
        create: {
          schoolId: ctx.schoolId,
          academicYearId: parsedInput.academicYearId,
          studentId: enr.studentId,
          enrollmentId: enr.id,
          proposed: evaluation.proposed,
          decision: evaluation.proposed,
          toGradeLevelId: nextGrade?.id ?? null,
          reasons: { needsDiscussion: evaluation.needsDiscussion, reasons: evaluation.reasons },
          status: "PROPOSED",
        },
      });
      generated += 1;
    }

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "GENERATE_PROMOTION_PROPOSALS",
      entityType: "ClassGroup",
      entityId: classGroup.id,
      after: { count: generated },
    });

    revalidatePath("/app/graduation");
    return { generated };
  });

export const updatePromotionDecisionAction = proposeAction
  .inputSchema(updatePromotionDecisionSchema)
  .action(async ({ parsedInput, ctx }) => {
    const existing = await prisma.promotionDecision.findFirst({
      where: { id: parsedInput.decisionId, schoolId: ctx.schoolId },
      include: { enrollment: { select: { classGroupId: true } } },
    });
    if (!existing) {
      throw new ActionError("Data keputusan kenaikan kelas tidak ditemukan.");
    }
    assertClassAccess(ctx, existing.enrollment.classGroupId);

    if (
      existing.status === "FINALIZED" &&
      !hasPermission(ctx, PERMISSIONS.PROMOTION_FINALIZE)
    ) {
      throw new ActionError("Keputusan sudah difinalisasi dan hanya dapat diubah oleh Kepala Sekolah atau Admin.");
    }

    const updated = await prisma.promotionDecision.update({
      where: { id: existing.id },
      data: {
        decision: parsedInput.decision,
        toGradeLevelId: parsedInput.toGradeLevelId ?? existing.toGradeLevelId,
        toClassGroupId: parsedInput.toClassGroupId ?? null,
        note: parsedInput.note ?? null,
        status: existing.status === "FINALIZED" ? "FINALIZED" : "REVIEWED",
      },
    });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "UPDATE_PROMOTION_DECISION",
      entityType: "PromotionDecision",
      entityId: updated.id,
      before: { decision: existing.decision, note: existing.note },
      after: { decision: updated.decision, note: updated.note },
    });

    revalidatePath("/app/graduation");
    return { id: updated.id };
  });

export const finalizePromotionsAction = createPermissionAction(
  PERMISSIONS.PROMOTION_FINALIZE
)
  .inputSchema(finalizePromotionsSchema)
  .action(async ({ parsedInput, ctx }) => {
    const decisions = await prisma.promotionDecision.findMany({
      where: {
        schoolId: ctx.schoolId,
        academicYearId: parsedInput.academicYearId,
        enrollment: { classGroupId: parsedInput.classGroupId },
      },
    });
    if (decisions.length === 0) {
      throw new ActionError("Buat usulan kenaikan kelas terlebih dahulu sebelum finalisasi.");
    }

    const now = new Date();
    await prisma.$transaction(async (tx) => {
      for (const dec of decisions) {
        const finalDecision = dec.decision ?? dec.proposed;
        await tx.promotionDecision.update({
          where: { id: dec.id },
          data: {
            decision: finalDecision,
            status: "FINALIZED",
            finalizedById: ctx.userId,
            finalizedAt: now,
          },
        });

        const latestRc = await tx.reportCard.findFirst({
          where: {
            schoolId: ctx.schoolId,
            studentId: dec.studentId,
            reportPeriod: { term: { academicYearId: parsedInput.academicYearId } },
          },
          orderBy: { createdAt: "desc" },
          select: { id: true },
        });
        if (latestRc) {
          await tx.reportCard.update({
            where: { id: latestRc.id },
            data: { promotion: finalDecision },
          });
        }
      }
    });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "FINALIZE_PROMOTIONS",
      entityType: "ClassGroup",
      entityId: parsedInput.classGroupId,
      after: { count: decisions.length },
    });

    revalidatePath("/app/graduation");
    revalidatePath("/app/report-cards");
    return { finalizedCount: decisions.length };
  });
