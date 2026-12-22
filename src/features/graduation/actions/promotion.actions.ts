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
import type { Prisma, PromotionResult } from "@/generated/prisma/client";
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
      prisma.school.findUniqueOrThrow({ where: { id: ctx.schoolId }, select: { level: true } }),
      prisma.classGroup.findFirst({
        where: { id: parsedInput.classGroupId, schoolId: ctx.schoolId, academicYearId: parsedInput.academicYearId },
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

    if (!classGroup) throw new ActionError("Rombel tidak ditemukan pada tahun ajaran ini.");
    if (classGroup.gradeLevel.isFinal) {
      throw new ActionError("Rombel tingkat akhir diproses melalui tab Kelulusan, bukan Kenaikan Kelas.");
    }

    const nextGrade = suggestNextGradeLevel(classGroup.gradeLevel.order, gradeLevels);
    const isPaud = isEarlyChildhoodScope(school.level, classGroup.gradeLevel.phase);
    const studentIds = enrollments.map((e) => e.studentId);

    const existingRows =
      studentIds.length > 0
        ? await prisma.promotionDecision.findMany({
            where: { academicYearId: parsedInput.academicYearId, studentId: { in: studentIds } },
            select: { id: true, studentId: true, status: true, decision: true },
          })
        : [];
    const existingByStudent = new Map(existingRows.map((r) => [r.studentId, r]));

    const creates: Prisma.PromotionDecisionCreateManyInput[] = [];
    const updates: { id: string; data: Prisma.PromotionDecisionUncheckedUpdateInput }[] = [];

    for (const enr of enrollments) {
      const existing = existingByStudent.get(enr.studentId);
      if (existing?.status === "FINALIZED") continue;
      const rc = enr.reportCards.at(0);
      const subjects = rc?.subjects ?? [];
      const scores = subjects
        .map((s) => (s.finalScore !== null ? Number(s.finalScore) : null))
        .filter((n): n is number => n !== null);
      const avgScore = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : null;
      const belowKktp = subjects.filter(
        (s) => s.finalScore !== null && s.kkm !== null && Number(s.finalScore) < Number(s.kkm)
      ).length;
      const totalAbsent = rc ? (rc.sickDays ?? 0) + (rc.permitDays ?? 0) + (rc.absentDays ?? 0) : null;
      const evaluation = evaluatePromotionCandidate({
        isEarlyChildhood: isPaud,
        attendancePercent: totalAbsent !== null ? Math.max(0, 100 - totalAbsent) : null,
        averageScore: avgScore,
        belowKktpCount: belowKktp,
        predicates: subjects.map((s) => s.predicate ?? ""),
        minAttendancePercent: parsedInput.minAttendancePercent,
        maxBelowKktp: parsedInput.maxBelowKktp,
      });

      const reasons = { needsDiscussion: evaluation.needsDiscussion, reasons: evaluation.reasons };
      if (!existing) {
        creates.push({
          schoolId: ctx.schoolId,
          academicYearId: parsedInput.academicYearId,
          studentId: enr.studentId,
          enrollmentId: enr.id,
          proposed: evaluation.proposed,
          decision: evaluation.proposed,
          toGradeLevelId: nextGrade?.id ?? null,
          reasons,
          status: "PROPOSED",
        });
      } else {
        const finalChoice = existing.decision ?? evaluation.proposed;
        updates.push({
          id: existing.id,
          data: {
            enrollmentId: enr.id,
            proposed: evaluation.proposed,
            decision: finalChoice,
            toGradeLevelId: finalChoice === "RETAINED" ? classGroup.gradeLevelId : (nextGrade?.id ?? null),
            reasons,
          },
        });
      }
    }

    await prisma.$transaction(async (tx) => {
      if (creates.length > 0) {
        await tx.promotionDecision.createMany({ data: creates, skipDuplicates: true });
      }
      await Promise.all(
        updates.map((u) => tx.promotionDecision.update({ where: { id: u.id }, data: u.data }))
      );
    });

    const generated = creates.length + updates.length;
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
    if (!existing) throw new ActionError("Data keputusan kenaikan kelas tidak ditemukan.");
    assertClassAccess(ctx, existing.enrollment.classGroupId);
    if (existing.status === "FINALIZED" && !hasPermission(ctx, PERMISSIONS.PROMOTION_FINALIZE)) {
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

export const finalizePromotionsAction = createPermissionAction(PERMISSIONS.PROMOTION_FINALIZE)
  .inputSchema(finalizePromotionsSchema)
  .action(async ({ parsedInput, ctx }) => {
    const decisions = await prisma.promotionDecision.findMany({
      where: {
        schoolId: ctx.schoolId,
        academicYearId: parsedInput.academicYearId,
        enrollment: { classGroupId: parsedInput.classGroupId },
      },
      select: { id: true, studentId: true, decision: true, proposed: true },
    });
    if (decisions.length === 0) {
      throw new ActionError("Buat usulan kenaikan kelas terlebih dahulu sebelum finalisasi.");
    }

    const now = new Date();
    const byOutcome = new Map<PromotionResult, { decisionIds: string[]; studentIds: string[] }>();
    for (const dec of decisions) {
      const outcome = dec.decision ?? dec.proposed;
      const group = byOutcome.get(outcome) ?? { decisionIds: [], studentIds: [] };
      group.decisionIds.push(dec.id);
      group.studentIds.push(dec.studentId);
      byOutcome.set(outcome, group);
    }

    await prisma.$transaction(async (tx) => {
      const allStudentIds = decisions.map((d) => d.studentId);
      const rcRows = await tx.reportCard.findMany({
        where: {
          schoolId: ctx.schoolId,
          studentId: { in: allStudentIds },
          reportPeriod: { term: { academicYearId: parsedInput.academicYearId } },
        },
        select: { id: true, studentId: true },
        orderBy: { createdAt: "desc" },
      });
      const latestRcByStudent = new Map<string, string>();
      for (const rc of rcRows) {
        if (!latestRcByStudent.has(rc.studentId)) latestRcByStudent.set(rc.studentId, rc.id);
      }

      for (const [outcome, group] of byOutcome.entries()) {
        await tx.promotionDecision.updateMany({
          where: { id: { in: group.decisionIds } },
          data: { decision: outcome, status: "FINALIZED", finalizedById: ctx.userId, finalizedAt: now },
        });
        const rcIds = group.studentIds
          .map((sid) => latestRcByStudent.get(sid))
          .filter((id): id is string => Boolean(id));
        if (rcIds.length > 0) {
          await tx.reportCard.updateMany({ where: { id: { in: rcIds } }, data: { promotion: outcome } });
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
