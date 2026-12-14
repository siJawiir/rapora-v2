"use server";

import { revalidatePath } from "next/cache";
import { applyPresetSchema } from "@/config/education-levels";
import { emptyToNull } from "@/lib/utils";
import {
  createLearningObjectiveSchema,
  deleteLearningObjectiveSchema,
  subjectSchema,
  toggleSubjectStatusSchema,
  updatePolicyKktpSchema,
} from "@/features/settings/schemas/settings.schemas";
import {
  ActionError,
  createPermissionAction,
} from "@/server/actions/safe-action";
import { PERMISSIONS } from "@/server/authz/permissions";
import { prisma, recordAuditLog } from "@/server/db/prisma";
import { applySchoolPresetService } from "@/server/services/school-preset.service";

export const applyCurriculumPresetAction = createPermissionAction(
  PERMISSIONS.SCHOOL_MANAGE
)
  .inputSchema(applyPresetSchema)
  .action(async ({ parsedInput, ctx }) => {
    await applySchoolPresetService({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      level: parsedInput.level,
      curriculumType: parsedInput.curriculumType,
    });

    revalidatePath("/app", "layout");
    return { applied: true };
  });

export const upsertSubjectAction = createPermissionAction(
  PERMISSIONS.CURRICULUM_MANAGE
)
  .inputSchema(subjectSchema)
  .action(async ({ parsedInput, ctx }) => {
    const code = parsedInput.code.toUpperCase();

    if (parsedInput.id) {
      const existing = await prisma.subject.findFirst({
        where: { id: parsedInput.id, schoolId: ctx.schoolId },
      });
      if (!existing) throw new ActionError("Mata pelajaran tidak ditemukan.");

      const updated = await prisma.subject.update({
        where: { id: existing.id },
        data: {
          code,
          name: parsedInput.name,
          shortName: emptyToNull(parsedInput.shortName),
          kind: parsedInput.kind,
          group: parsedInput.group,
          isHomeroomDefault: parsedInput.isHomeroomDefault,
        },
      });

      await recordAuditLog({
        schoolId: ctx.schoolId,
        actorId: ctx.userId,
        action: "subject.update",
        entityType: "Subject",
        entityId: updated.id,
        after: { code, name: updated.name },
      });

      revalidatePath("/app/settings/curriculum");
      return { id: updated.id };
    }

    const dup = await prisma.subject.findFirst({
      where: { schoolId: ctx.schoolId, code },
    });
    if (dup) {
      throw new ActionError(`Kode mata pelajaran "${code}" sudah digunakan.`);
    }

    const created = await prisma.subject.create({
      data: {
        schoolId: ctx.schoolId,
        code,
        name: parsedInput.name,
        shortName: emptyToNull(parsedInput.shortName),
        kind: parsedInput.kind,
        group: parsedInput.group,
        isHomeroomDefault: parsedInput.isHomeroomDefault,
      },
    });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "subject.create",
      entityType: "Subject",
      entityId: created.id,
      after: { code, name: created.name },
    });

    revalidatePath("/app/settings/curriculum");
    return { id: created.id };
  });

export const toggleSubjectStatusAction = createPermissionAction(
  PERMISSIONS.CURRICULUM_MANAGE
)
  .inputSchema(toggleSubjectStatusSchema)
  .action(async ({ parsedInput, ctx }) => {
    const existing = await prisma.subject.findFirst({
      where: { id: parsedInput.id, schoolId: ctx.schoolId },
    });
    if (!existing) throw new ActionError("Mata pelajaran tidak ditemukan.");

    await prisma.subject.update({
      where: { id: existing.id },
      data: { status: parsedInput.status },
    });

    revalidatePath("/app/settings/curriculum");
    return { id: existing.id };
  });

export const updatePolicyKktpAction = createPermissionAction(
  PERMISSIONS.CURRICULUM_MANAGE
)
  .inputSchema(updatePolicyKktpSchema)
  .action(async ({ parsedInput, ctx }) => {
    const existing = await prisma.gradingPolicy.findFirst({
      where: { id: parsedInput.id, schoolId: ctx.schoolId },
    });
    if (!existing) {
      throw new ActionError("Kebijakan penilaian tidak ditemukan.");
    }

    await prisma.gradingPolicy.update({
      where: { id: existing.id },
      data: { defaultKktp: parsedInput.defaultKktp },
    });

    revalidatePath("/app/settings/curriculum");
    return { id: existing.id };
  });

export const upsertLearningObjectiveAction = createPermissionAction(
  PERMISSIONS.CURRICULUM_MANAGE
)
  .inputSchema(createLearningObjectiveSchema)
  .action(async ({ parsedInput, ctx }) => {
    const termType =
      parsedInput.termType === "ALL" ? null : parsedInput.termType;
    const code = parsedInput.code.trim().toUpperCase();

    if (parsedInput.id) {
      const existing = await prisma.learningObjective.findFirst({
        where: { id: parsedInput.id, schoolId: ctx.schoolId },
      });
      if (!existing) throw new ActionError("TP/KD tidak ditemukan.");

      const conflict = await prisma.learningObjective.findFirst({
        where: {
          schoolId: ctx.schoolId,
          subjectId: parsedInput.subjectId,
          gradeLevelId: parsedInput.gradeLevelId,
          code,
          id: { not: existing.id },
        },
        select: { id: true, isActive: true },
      });
      if (conflict) {
        throw new ActionError(
          `Kode TP/KD "${code}" sudah ada pada tingkat & mapel ini.`
        );
      }

      const updated = await prisma.learningObjective.update({
        where: { id: existing.id },
        data: {
          subjectId: parsedInput.subjectId,
          gradeLevelId: parsedInput.gradeLevelId,
          termType,
          domain: parsedInput.domain,
          code,
          description: parsedInput.description,
          shortDescription: emptyToNull(parsedInput.shortDescription),
          kktp: parsedInput.kktp ?? null,
        },
      });
      revalidatePath("/app/settings/curriculum");
      revalidatePath("/app/teaching");
      revalidatePath("/app/assessments");
      return { id: updated.id };
    }

    const existingSameCode = await prisma.learningObjective.findFirst({
      where: {
        schoolId: ctx.schoolId,
        subjectId: parsedInput.subjectId,
        gradeLevelId: parsedInput.gradeLevelId,
        code,
      },
      select: { id: true, isActive: true },
    });
    if (existingSameCode) {
      throw new ActionError(
        existingSameCode.isActive
          ? `Kode TP/KD "${code}" sudah ada pada tingkat & mapel ini.`
          : `Kode TP/KD "${code}" pernah diarsipkan. Gunakan kode baru.`
      );
    }

    const maxOrder = await prisma.learningObjective.aggregate({
      where: {
        schoolId: ctx.schoolId,
        subjectId: parsedInput.subjectId,
        gradeLevelId: parsedInput.gradeLevelId,
      },
      _max: { order: true },
    });

    const created = await prisma.learningObjective.create({
      data: {
        schoolId: ctx.schoolId,
        subjectId: parsedInput.subjectId,
        gradeLevelId: parsedInput.gradeLevelId,
        termType,
        domain: parsedInput.domain,
        code,
        description: parsedInput.description,
        shortDescription: emptyToNull(parsedInput.shortDescription),
        kktp: parsedInput.kktp ?? null,
        order: (maxOrder._max.order ?? 0) + 1,
        source: "MANUAL",
      },
    });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "learning_objective.create",
      entityType: "LearningObjective",
      entityId: created.id,
      after: { code: created.code, domain: created.domain },
    });

    revalidatePath("/app/settings/curriculum");
    revalidatePath("/app/teaching");
    revalidatePath("/app/assessments");
    return { id: created.id };
  });

export const deleteLearningObjectiveAction = createPermissionAction(
  PERMISSIONS.CURRICULUM_MANAGE
)
  .inputSchema(deleteLearningObjectiveSchema)
  .action(async ({ parsedInput, ctx }) => {
    const existing = await prisma.learningObjective.findFirst({
      where: { id: parsedInput.id, schoolId: ctx.schoolId },
    });
    if (!existing) throw new ActionError("TP/KD tidak ditemukan.");

    await prisma.learningObjective.update({
      where: { id: existing.id },
      data: { isActive: false },
    });

    revalidatePath("/app/settings/curriculum");
    revalidatePath("/app/teaching");
    revalidatePath("/app/assessments");
    return { id: existing.id };
  });
