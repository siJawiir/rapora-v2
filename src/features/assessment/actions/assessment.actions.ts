"use server";

import { revalidatePath } from "next/cache";
import {
  deleteAssessmentSchema,
  saveAssessmentScoresSchema,
  upsertAssessmentSchema,
} from "@/features/assessment/schemas/assessment.schemas";
import {
  createAssessmentsWithOptionalBlueprint,
  resolveScopedObjectiveAndParallelIds,
  updateAssessmentWithOptionalSync,
} from "@/features/assessment/services/assessment-blueprint.service";
import { parseDateKeyToUtc } from "@/features/assessment/utils/policy-resolver";
import { emptyToNull } from "@/lib/utils";
import {
  ActionError,
  createAnyPermissionAction,
} from "@/server/actions/safe-action";
import {
  canWriteTeachingAssignment,
  hasPermission,
  PERMISSIONS,
} from "@/server/authz/permissions";
import { prisma, recordAuditLog } from "@/server/db/prisma";

export const upsertAssessmentAction = createAnyPermissionAction([
  PERMISSIONS.ASSESSMENT_WRITE_OWN,
  PERMISSIONS.ASSESSMENT_MANAGE,
])
  .inputSchema(upsertAssessmentSchema)
  .action(async ({ parsedInput, ctx }) => {
    const ta = await prisma.teachingAssignment.findFirst({
      where: { id: parsedInput.teachingAssignmentId, schoolId: ctx.schoolId },
      include: { classGroup: { select: { gradeLevelId: true } } },
    });
    if (!ta) throw new ActionError("Penugasan mengajar tidak ditemukan.");
    if (!canWriteTeachingAssignment(ctx, ta.id)) {
      throw new ActionError("Anda tidak berhak mengelola asesmen kelas ini.");
    }

    const { objectiveIds, parallelAssignmentIds: validParallelIds } =
      await resolveScopedObjectiveAndParallelIds({
        schoolId: ctx.schoolId,
        academicYearId: ta.academicYearId,
        gradeLevelId: ta.classGroup.gradeLevelId,
        subjectId: ta.subjectId,
        objectiveIds: parsedInput.objectiveIds,
        requestedParallelIds: parsedInput.parallelAssignmentIds ?? [],
        isCreating: !parsedInput.id,
        canWriteId: (id) => canWriteTeachingAssignment(ctx, id),
      });
    const dateUtc = parseDateKeyToUtc(parsedInput.date);

    const writableSiblingIds = hasPermission(ctx, PERMISSIONS.ASSESSMENT_MANAGE)
      ? null
      : (ctx.teachingAssignmentIds ?? []);

    const outcome = await prisma.$transaction(async (tx) => {
      if (parsedInput.id) {
        const existing = await tx.assessment.findFirst({
          where: {
            id: parsedInput.id,
            schoolId: ctx.schoolId,
            teachingAssignmentId: ta.id,
          },
          select: { id: true, templateId: true },
        });
        if (!existing) throw new ActionError("Asesmen tidak ditemukan.");

        const res = await updateAssessmentWithOptionalSync(tx, {
          assessmentId: existing.id,
          schoolId: ctx.schoolId,
          templateId: existing.templateId,
          syncToParallel: Boolean(parsedInput.syncToParallel),
          writableSiblingAssignmentIds: writableSiblingIds,
          title: parsedInput.title,
          purpose: parsedInput.purpose,
          domain: parsedInput.domain,
          componentKey: emptyToNull(parsedInput.componentKey),
          technique: parsedInput.technique,
          dateUtc,
          maxScore: parsedInput.maxScore,
          weight: parsedInput.weight,
          objectiveIds,
        });
        return { id: res.id, affectedCount: res.syncedCount };
      }

      const res = await createAssessmentsWithOptionalBlueprint(tx, {
        schoolId: ctx.schoolId,
        userId: ctx.userId,
        academicYearId: ta.academicYearId,
        gradeLevelId: ta.classGroup.gradeLevelId,
        subjectId: ta.subjectId,
        termId: parsedInput.termId,
        primaryAssignmentId: ta.id,
        parallelAssignmentIds: validParallelIds,
        title: parsedInput.title,
        purpose: parsedInput.purpose,
        domain: parsedInput.domain,
        componentKey: emptyToNull(parsedInput.componentKey),
        technique: parsedInput.technique,
        dateUtc,
        maxScore: parsedInput.maxScore,
        weight: parsedInput.weight,
        objectiveIds,
      });
      return { id: res.id, affectedCount: res.createdCount };
    });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: parsedInput.id ? "assessment.update" : "assessment.create",
      entityType: "Assessment",
      entityId: outcome.id,
      after: {
        title: parsedInput.title,
        purpose: parsedInput.purpose,
        affectedCount: outcome.affectedCount,
      },
    });

    revalidatePath("/app/assessments");
    revalidatePath("/app/teaching");
    return outcome;
  });

export const deleteAssessmentAction = createAnyPermissionAction([
  PERMISSIONS.ASSESSMENT_WRITE_OWN,
  PERMISSIONS.ASSESSMENT_MANAGE,
])
  .inputSchema(deleteAssessmentSchema)
  .action(async ({ parsedInput, ctx }) => {
    const existing = await prisma.assessment.findFirst({
      where: {
        id: parsedInput.id,
        teachingAssignmentId: parsedInput.teachingAssignmentId,
        schoolId: ctx.schoolId,
      },
      select: { id: true, title: true, teachingAssignmentId: true },
    });
    if (!existing) throw new ActionError("Asesmen tidak ditemukan.");
    if (!canWriteTeachingAssignment(ctx, existing.teachingAssignmentId)) {
      throw new ActionError("Anda tidak berhak menghapus asesmen kelas ini.");
    }

    await prisma.assessment.delete({ where: { id: existing.id } });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "assessment.delete",
      entityType: "Assessment",
      entityId: existing.id,
      before: { title: existing.title },
    });

    revalidatePath("/app/assessments");
    revalidatePath(`/app/teaching/${existing.teachingAssignmentId}`);
    return { id: existing.id };
  });

export const saveAssessmentScoresAction = createAnyPermissionAction([
  PERMISSIONS.ASSESSMENT_WRITE_OWN,
  PERMISSIONS.ASSESSMENT_MANAGE,
])
  .inputSchema(saveAssessmentScoresSchema)
  .action(async ({ parsedInput, ctx }) => {
    const ta = await prisma.teachingAssignment.findFirst({
      where: { id: parsedInput.teachingAssignmentId, schoolId: ctx.schoolId },
      select: { id: true, classGroupId: true },
    });
    if (!ta) throw new ActionError("Penugasan mengajar tidak ditemukan.");
    if (!canWriteTeachingAssignment(ctx, ta.id)) {
      throw new ActionError("Anda tidak berhak mengisi nilai kelas ini.");
    }

    const [validAssessments, activeEnrollments] = await Promise.all([
      prisma.assessment.findMany({
        where: {
          schoolId: ctx.schoolId,
          teachingAssignmentId: ta.id,
          termId: parsedInput.termId,
        },
        select: { id: true },
      }),
      prisma.enrollment.findMany({
        where: {
          schoolId: ctx.schoolId,
          classGroupId: ta.classGroupId,
          status: "ACTIVE",
        },
        select: { id: true, studentId: true },
      }),
    ]);

    const assessmentSet = new Set(validAssessments.map((a) => a.id));
    const enrollmentMap = new Map(
      activeEnrollments.map((en) => [en.id, en.studentId])
    );
    const validEntries = parsedInput.entries.filter(
      (entry) =>
        assessmentSet.has(entry.assessmentId) &&
        enrollmentMap.get(entry.enrollmentId) === entry.studentId
    );

    await prisma.$transaction(async (tx) => {
      for (const entry of validEntries) {
        const hasValue =
          entry.score !== null ||
          entry.qualitative !== null ||
          entry.remedialScore !== null ||
          entry.isExcused;

        if (!hasValue) {
          await tx.assessmentScore.deleteMany({
            where: { assessmentId: entry.assessmentId, studentId: entry.studentId },
          });
          continue;
        }

        await tx.assessmentScore.upsert({
          where: {
            assessmentId_studentId: {
              assessmentId: entry.assessmentId,
              studentId: entry.studentId,
            },
          },
          create: {
            assessmentId: entry.assessmentId,
            studentId: entry.studentId,
            enrollmentId: entry.enrollmentId,
            score: entry.score,
            qualitative: entry.qualitative,
            remedialScore: entry.remedialScore,
            isExcused: entry.isExcused,
            gradedById: ctx.userId,
          },
          update: {
            enrollmentId: entry.enrollmentId,
            score: entry.score,
            qualitative: entry.qualitative,
            remedialScore: entry.remedialScore,
            isExcused: entry.isExcused,
            gradedById: ctx.userId,
          },
        });
      }
    });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "assessment_score.save_batch",
      entityType: "TeachingAssignment",
      entityId: ta.id,
      after: { termId: parsedInput.termId, savedCount: validEntries.length },
    });

    revalidatePath("/app/assessments");
    revalidatePath(`/app/teaching/${ta.id}`);
    return { savedCount: validEntries.length };
  });
