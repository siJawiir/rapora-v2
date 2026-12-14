"use server";

import { revalidatePath } from "next/cache";
import {
  createTeachingObjectiveSchema,
  deleteTeachingObjectiveSchema,
} from "@/features/teaching/schemas/teaching.schemas";
import { emptyToNull } from "@/lib/utils";
import {
  ActionError,
  createPermissionAction,
} from "@/server/actions/safe-action";
import { PERMISSIONS } from "@/server/authz/permissions";
import { prisma, recordAuditLog } from "@/server/db/prisma";

export const createTeachingObjectiveAction = createPermissionAction(
  PERMISSIONS.CURRICULUM_MANAGE
)
  .inputSchema(createTeachingObjectiveSchema)
  .action(async ({ parsedInput, ctx }) => {
    const assignment = await prisma.teachingAssignment.findFirst({
      where: { id: parsedInput.teachingAssignmentId, schoolId: ctx.schoolId },
      include: {
        classGroup: { select: { gradeLevelId: true } },
      },
    });
    if (!assignment) {
      throw new ActionError("Penugasan mengajar tidak ditemukan.");
    }

    const code = parsedInput.code.trim().toUpperCase();
    const gradeLevelId = assignment.classGroup.gradeLevelId;

    const existing = await prisma.learningObjective.findFirst({
      where: {
        schoolId: ctx.schoolId,
        subjectId: assignment.subjectId,
        gradeLevelId,
        code,
      },
      select: { id: true, isActive: true },
    });
    if (existing) {
      throw new ActionError(
        existing.isActive
          ? `Kode TP/KD "${code}" sudah ada pada tingkat ini.`
          : `Kode TP/KD "${code}" pernah diarsipkan. Gunakan kode baru.`
      );
    }

    const count = await prisma.learningObjective.count({
      where: {
        schoolId: ctx.schoolId,
        subjectId: assignment.subjectId,
        gradeLevelId,
      },
    });

    const created = await prisma.learningObjective.create({
      data: {
        schoolId: ctx.schoolId,
        subjectId: assignment.subjectId,
        gradeLevelId,
        code,
        description: parsedInput.description,
        shortDescription: emptyToNull(parsedInput.shortDescription),
        domain: parsedInput.domain,
        kktp: parsedInput.kktp ?? null,
        termType: parsedInput.termType ?? null,
        order: count + 1,
        source: "MANUAL",
      },
    });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "teaching_objective.create",
      entityType: "LearningObjective",
      entityId: created.id,
      after: { code, teachingAssignmentId: assignment.id },
    });

    revalidatePath(`/app/teaching/${assignment.id}`);
    revalidatePath("/app/teaching");
    revalidatePath("/app/assessments");
    revalidatePath("/app/settings/curriculum");
    return { id: created.id };
  });

export const deleteTeachingObjectiveAction = createPermissionAction(
  PERMISSIONS.CURRICULUM_MANAGE
)
  .inputSchema(deleteTeachingObjectiveSchema)
  .action(async ({ parsedInput, ctx }) => {
    const assignment = await prisma.teachingAssignment.findFirst({
      where: { id: parsedInput.teachingAssignmentId, schoolId: ctx.schoolId },
      include: { classGroup: { select: { gradeLevelId: true } } },
    });
    if (!assignment) {
      throw new ActionError("Penugasan mengajar tidak ditemukan.");
    }

    const objective = await prisma.learningObjective.findFirst({
      where: {
        id: parsedInput.objectiveId,
        schoolId: ctx.schoolId,
        subjectId: assignment.subjectId,
        gradeLevelId: assignment.classGroup.gradeLevelId,
      },
    });
    if (!objective) {
      throw new ActionError("TP/KD tidak ditemukan untuk penugasan ini.");
    }

    await prisma.learningObjective.update({
      where: { id: objective.id },
      data: { isActive: false },
    });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "teaching_objective.archive",
      entityType: "LearningObjective",
      entityId: objective.id,
      before: { code: objective.code, description: objective.description },
    });

    revalidatePath(`/app/teaching/${assignment.id}`);
    revalidatePath("/app/teaching");
    revalidatePath("/app/assessments");
    revalidatePath("/app/settings/curriculum");
    return { id: objective.id };
  });
