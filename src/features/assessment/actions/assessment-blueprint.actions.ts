"use server";

import { revalidatePath } from "next/cache";
import { syncLevelTemplatesSchema } from "@/features/assessment/schemas/assessment.schemas";
import { findMissingTemplateIds } from "@/features/assessment/utils/blueprint-sync-helpers";
import {
  ActionError,
  createAnyPermissionAction,
} from "@/server/actions/safe-action";
import {
  canWriteTeachingAssignment,
  PERMISSIONS,
} from "@/server/authz/permissions";
import { prisma, recordAuditLog } from "@/server/db/prisma";

export const syncGradeTemplatesToAssignmentAction = createAnyPermissionAction([
  PERMISSIONS.ASSESSMENT_WRITE_OWN,
  PERMISSIONS.ASSESSMENT_MANAGE,
])
  .inputSchema(syncLevelTemplatesSchema)
  .action(async ({ parsedInput, ctx }) => {
    const ta = await prisma.teachingAssignment.findFirst({
      where: { id: parsedInput.teachingAssignmentId, schoolId: ctx.schoolId },
      include: { classGroup: { select: { gradeLevelId: true } } },
    });
    if (!ta) throw new ActionError("Penugasan mengajar tidak ditemukan.");
    if (!canWriteTeachingAssignment(ctx, ta.id)) {
      throw new ActionError("Anda tidak berhak menyinkronkan tugas kelas ini.");
    }

    const [templates, existingAssessments] = await Promise.all([
      prisma.assessmentTemplate.findMany({
        where: {
          schoolId: ctx.schoolId,
          academicYearId: ta.academicYearId,
          gradeLevelId: ta.classGroup.gradeLevelId,
          subjectId: ta.subjectId,
          termId: parsedInput.termId,
          isArchived: false,
        },
        include: { objectives: { select: { learningObjectiveId: true } } },
        orderBy: { defaultDate: "asc" },
      }),
      prisma.assessment.findMany({
        where: {
          schoolId: ctx.schoolId,
          teachingAssignmentId: ta.id,
          termId: parsedInput.termId,
        },
        select: { templateId: true },
      }),
    ]);

    const missingSet = new Set(findMissingTemplateIds(templates, existingAssessments));
    const toCreate = templates.filter((t) => missingSet.has(t.id));
    if (toCreate.length === 0) {
      return { syncedCount: 0 };
    }

    await prisma.$transaction(async (tx) => {
      for (const tpl of toCreate) {
        await tx.assessment.create({
          data: {
            schoolId: ctx.schoolId,
            teachingAssignmentId: ta.id,
            termId: parsedInput.termId,
            templateId: tpl.id,
            title: tpl.title,
            purpose: tpl.purpose,
            domain: tpl.domain,
            componentKey: tpl.componentKey,
            technique: tpl.technique,
            date: tpl.defaultDate,
            maxScore: tpl.maxScore,
            weight: tpl.weight,
            description: tpl.description,
            objectives: {
              create: tpl.objectives.map((o) => ({
                learningObjectiveId: o.learningObjectiveId,
              })),
            },
          },
        });
      }
    });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "assessment.sync_level_templates",
      entityType: "TeachingAssignment",
      entityId: ta.id,
      after: { syncedCount: toCreate.length, termId: parsedInput.termId },
    });

    revalidatePath("/app/assessments");
    revalidatePath(`/app/teaching/${ta.id}`);
    return { syncedCount: toCreate.length };
  });
