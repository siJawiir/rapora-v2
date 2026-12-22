"use server";

import { revalidatePath } from "next/cache";
import { PROFILE_DIMENSIONS_SEED } from "@/config/curriculum-presets";
import {
  createCocurricularActivitySchema,
  deleteCocurricularActivitySchema,
  saveCocurricularAssessmentsSchema,
  updateCocurricularActivitySchema,
} from "@/features/assessment/schemas/assessment.schemas";
import { persistCocurricularRatings } from "@/features/assessment/services/cocurricular-batch.service";
import { emptyToNull } from "@/lib/utils";
import {
  ActionError,
  createAnyPermissionAction,
} from "@/server/actions/safe-action";
import { PERMISSIONS } from "@/server/authz/permissions";
import { prisma, recordAuditLog } from "@/server/db/prisma";

function resolveDimensionSeeds(
  codes: readonly string[]
): (typeof PROFILE_DIMENSIONS_SEED)[number][] {
  const seedByCode = new Map(
    PROFILE_DIMENSIONS_SEED.map((d) => [d.code, d])
  );
  return codes
    .map((code) => seedByCode.get(code))
    .filter(
      (d): d is (typeof PROFILE_DIMENSIONS_SEED)[number] => d !== undefined
    );
}

export const createCocurricularActivityAction = createAnyPermissionAction([
  PERMISSIONS.COCURRICULAR_MANAGE,
  PERMISSIONS.ASSESSMENT_MANAGE,
])
  .inputSchema(createCocurricularActivitySchema)
  .action(async ({ parsedInput, ctx }) => {
    const validClasses = await prisma.classGroup.findMany({
      where: {
        id: { in: parsedInput.classGroupIds },
        schoolId: ctx.schoolId,
      },
      select: { id: true },
    });
    if (validClasses.length === 0) {
      throw new ActionError("Pilih minimal satu rombel yang valid.");
    }

    const selectedSeeds = resolveDimensionSeeds(parsedInput.dimensionCodes);
    if (selectedSeeds.length === 0) {
      throw new ActionError("Pilih minimal satu dimensi yang valid.");
    }

    const createdId = await prisma.$transaction(async (tx) => {
      await tx.profileDimension.createMany({
        data: selectedSeeds.map((dim) => ({
          code: dim.code,
          group: dim.group,
          name: dim.name,
          description: dim.description,
          order: dim.order,
        })),
        skipDuplicates: true,
      });

      const activity = await tx.cocurricularActivity.create({
        data: {
          schoolId: ctx.schoolId,
          termId: parsedInput.termId,
          title: parsedInput.title,
          theme: emptyToNull(parsedInput.theme),
          form: parsedInput.form,
          description: emptyToNull(parsedInput.description),
          classGroupIds: validClasses.map((c) => c.id),
          dimensions: {
            create: selectedSeeds.map((d) => ({ dimensionCode: d.code })),
          },
        },
      });
      return activity.id;
    });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "cocurricular.create",
      entityType: "CocurricularActivity",
      entityId: createdId,
      after: { title: parsedInput.title, form: parsedInput.form },
    });

    revalidatePath("/app/assessments");
    return { id: createdId };
  });

export const updateCocurricularActivityAction = createAnyPermissionAction([
  PERMISSIONS.COCURRICULAR_MANAGE,
  PERMISSIONS.ASSESSMENT_MANAGE,
])
  .inputSchema(updateCocurricularActivitySchema)
  .action(async ({ parsedInput, ctx }) => {
    const existing = await prisma.cocurricularActivity.findFirst({
      where: { id: parsedInput.id, schoolId: ctx.schoolId },
      include: { dimensions: { select: { dimensionCode: true } } },
    });
    if (!existing) {
      throw new ActionError("Kegiatan kokurikuler tidak ditemukan.");
    }

    const validClasses = await prisma.classGroup.findMany({
      where: {
        id: { in: parsedInput.classGroupIds },
        schoolId: ctx.schoolId,
      },
      select: { id: true },
    });
    if (validClasses.length === 0) {
      throw new ActionError("Pilih minimal satu rombel yang valid.");
    }

    const selectedSeeds = resolveDimensionSeeds(parsedInput.dimensionCodes);
    if (selectedSeeds.length === 0) {
      throw new ActionError("Pilih minimal satu dimensi yang valid.");
    }

    const nextCodeSet = new Set(selectedSeeds.map((d) => d.code));
    const currentCodeSet = new Set(
      existing.dimensions.map((d) => d.dimensionCode)
    );
    const removedCodes = existing.dimensions
      .filter((d) => !nextCodeSet.has(d.dimensionCode))
      .map((d) => d.dimensionCode);
    const addedCodes = selectedSeeds
      .filter((d) => !currentCodeSet.has(d.code))
      .map((d) => d.code);

    await prisma.$transaction(async (tx) => {
      await tx.profileDimension.createMany({
        data: selectedSeeds.map((dim) => ({
          code: dim.code,
          group: dim.group,
          name: dim.name,
          description: dim.description,
          order: dim.order,
        })),
        skipDuplicates: true,
      });

      await tx.cocurricularActivity.update({
        where: { id: existing.id },
        data: {
          title: parsedInput.title,
          theme: emptyToNull(parsedInput.theme),
          form: parsedInput.form,
          description: emptyToNull(parsedInput.description),
          classGroupIds: validClasses.map((c) => c.id),
        },
      });

      if (removedCodes.length > 0) {
        await tx.cocurricularDimension.deleteMany({
          where: {
            activityId: existing.id,
            dimensionCode: { in: removedCodes },
          },
        });
      }

      if (addedCodes.length > 0) {
        await tx.cocurricularDimension.createMany({
          data: addedCodes.map((dimensionCode) => ({
            activityId: existing.id,
            dimensionCode,
          })),
          skipDuplicates: true,
        });
      }
    });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "cocurricular.update",
      entityType: "CocurricularActivity",
      entityId: existing.id,
      after: { title: parsedInput.title, form: parsedInput.form },
    });

    revalidatePath("/app/assessments");
    return { id: existing.id };
  });

export const deleteCocurricularActivityAction = createAnyPermissionAction([
  PERMISSIONS.COCURRICULAR_MANAGE,
  PERMISSIONS.ASSESSMENT_MANAGE,
])
  .inputSchema(deleteCocurricularActivitySchema)
  .action(async ({ parsedInput, ctx }) => {
    const existing = await prisma.cocurricularActivity.findFirst({
      where: { id: parsedInput.id, schoolId: ctx.schoolId },
      select: { id: true, title: true },
    });
    if (!existing) throw new ActionError("Kegiatan kokurikuler tidak ditemukan.");

    await prisma.cocurricularActivity.delete({ where: { id: existing.id } });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "cocurricular.delete",
      entityType: "CocurricularActivity",
      entityId: existing.id,
      before: { title: existing.title },
    });

    revalidatePath("/app/assessments");
    return { id: existing.id };
  });

export const saveCocurricularAssessmentsAction = createAnyPermissionAction([
  PERMISSIONS.COCURRICULAR_MANAGE,
  PERMISSIONS.ASSESSMENT_WRITE_OWN,
  PERMISSIONS.ASSESSMENT_MANAGE,
])
  .inputSchema(saveCocurricularAssessmentsSchema)
  .action(async ({ parsedInput, ctx }) => {
    const activity = await prisma.cocurricularActivity.findFirst({
      where: { id: parsedInput.activityId, schoolId: ctx.schoolId },
      include: { dimensions: { select: { dimensionCode: true } } },
    });
    if (!activity) {
      throw new ActionError("Kegiatan kokurikuler tidak ditemukan.");
    }

    const allowedDims = new Set(
      activity.dimensions.map((d) => d.dimensionCode)
    );
    const schoolStudents = await prisma.student.findMany({
      where: {
        schoolId: ctx.schoolId,
        id: {
          in: Array.from(new Set(parsedInput.entries.map((e) => e.studentId))),
        },
      },
      select: { id: true },
    });
    const studentSet = new Set(schoolStudents.map((s) => s.id));

    const validEntries = parsedInput.entries.filter(
      (e) => studentSet.has(e.studentId) && allowedDims.has(e.dimensionCode)
    );
    if (validEntries.length === 0) {
      return { savedCount: 0 };
    }

    await prisma.$transaction(async (tx) => {
      await persistCocurricularRatings(tx, {
        activityId: activity.id,
        entries: validEntries,
        assessedById: ctx.userId,
      });
    });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "cocurricular_assessment.save",
      entityType: "CocurricularActivity",
      entityId: activity.id,
      after: { savedCount: validEntries.length },
    });

    revalidatePath("/app/assessments");
    return { savedCount: validEntries.length };
  });
