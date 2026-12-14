"use server";

import { revalidatePath } from "next/cache";
import {
  copyGradeSubjectsSchema,
  copyObjectivesSchema,
  deleteGradeSubjectSchema,
  gradeSubjectSchema,
  seedGradeSubjectsSchema,
} from "@/features/settings/schemas/settings.schemas";
import {
  ActionError,
  createPermissionAction,
} from "@/server/actions/safe-action";
import { PERMISSIONS } from "@/server/authz/permissions";
import { prisma, recordAuditLog } from "@/server/db/prisma";
import { seedGradeSubjectsForGradeLevel } from "@/server/services/grade-subject-sync.service";

function revalidateCurriculumDependents(): void {
  revalidatePath("/app/settings/curriculum");
  revalidatePath("/app/classes");
  revalidatePath("/app/teaching");
  revalidatePath("/app/assessments");
}

export const upsertGradeSubjectAction = createPermissionAction(
  PERMISSIONS.CURRICULUM_MANAGE
)
  .inputSchema(gradeSubjectSchema)
  .action(async ({ parsedInput, ctx }) => {
    const [level, subject, policy, year] = await Promise.all([
      prisma.gradeLevel.findFirst({
        where: { id: parsedInput.gradeLevelId, schoolId: ctx.schoolId },
        select: { id: true },
      }),
      prisma.subject.findFirst({
        where: { id: parsedInput.subjectId, schoolId: ctx.schoolId },
        select: { id: true },
      }),
      prisma.gradingPolicy.findFirst({
        where: { id: parsedInput.gradingPolicyId, schoolId: ctx.schoolId },
        select: { id: true },
      }),
      prisma.academicYear.findFirst({
        where: { id: parsedInput.academicYearId, schoolId: ctx.schoolId },
        select: { id: true },
      }),
    ]);

    if (!level || !subject || !policy || !year) {
      throw new ActionError("Data tingkat, mapel, kebijakan nilai, atau tahun ajaran tidak valid.");
    }

    const saved = await prisma.gradeSubject.upsert({
      where: {
        academicYearId_gradeLevelId_subjectId: {
          academicYearId: year.id,
          gradeLevelId: level.id,
          subjectId: subject.id,
        },
      },
      create: {
        schoolId: ctx.schoolId,
        academicYearId: year.id,
        gradeLevelId: level.id,
        subjectId: subject.id,
        gradingPolicyId: policy.id,
        curriculumType: parsedInput.curriculumType,
        kkm: parsedInput.kkm,
        weeklyHours: parsedInput.weeklyHours,
        reportOrder: parsedInput.reportOrder,
        isMandatory: parsedInput.isMandatory,
      },
      update: {
        gradingPolicyId: policy.id,
        curriculumType: parsedInput.curriculumType,
        kkm: parsedInput.kkm,
        weeklyHours: parsedInput.weeklyHours,
        reportOrder: parsedInput.reportOrder,
        isMandatory: parsedInput.isMandatory,
      },
    });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: parsedInput.id ? "grade_subject.update" : "grade_subject.upsert",
      entityType: "GradeSubject",
      entityId: saved.id,
      after: {
        gradeLevelId: level.id,
        subjectId: subject.id,
        reportOrder: saved.reportOrder,
      },
    });

    revalidateCurriculumDependents();
    return { id: saved.id };
  });

export const deleteGradeSubjectAction = createPermissionAction(
  PERMISSIONS.CURRICULUM_MANAGE
)
  .inputSchema(deleteGradeSubjectSchema)
  .action(async ({ parsedInput, ctx }) => {
    const existing = await prisma.gradeSubject.findFirst({
      where: { id: parsedInput.id, schoolId: ctx.schoolId },
      select: { id: true, gradeLevelId: true, subjectId: true },
    });
    if (!existing) throw new ActionError("Struktur mapel tingkat tidak ditemukan.");

    await prisma.gradeSubject.delete({ where: { id: existing.id } });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "grade_subject.delete",
      entityType: "GradeSubject",
      entityId: existing.id,
      before: existing,
    });

    revalidateCurriculumDependents();
    return { id: existing.id };
  });

export const copyGradeSubjectsAction = createPermissionAction(
  PERMISSIONS.CURRICULUM_MANAGE
)
  .inputSchema(copyGradeSubjectsSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (parsedInput.fromGradeLevelId === parsedInput.toGradeLevelId) {
      throw new ActionError("Tingkat sumber dan tingkat tujuan tidak boleh sama.");
    }

    const [sourceRows, targetRows] = await Promise.all([
      prisma.gradeSubject.findMany({
        where: {
          schoolId: ctx.schoolId,
          academicYearId: parsedInput.academicYearId,
          gradeLevelId: parsedInput.fromGradeLevelId,
        },
        orderBy: { reportOrder: "asc" },
      }),
      prisma.gradeSubject.findMany({
        where: {
          schoolId: ctx.schoolId,
          academicYearId: parsedInput.academicYearId,
          gradeLevelId: parsedInput.toGradeLevelId,
        },
        select: { subjectId: true, reportOrder: true },
      }),
    ]);

    if (sourceRows.length === 0) {
      throw new ActionError("Tingkat sumber belum memiliki daftar mata pelajaran.");
    }

    const targetSubjectSet = new Set(targetRows.map((r) => r.subjectId));
    let nextOrder = targetRows.reduce((max, r) => Math.max(max, r.reportOrder), 0);

    const toInsert = sourceRows
      .filter((s) => !targetSubjectSet.has(s.subjectId))
      .map((s) => {
        nextOrder++;
        return {
          schoolId: ctx.schoolId,
          academicYearId: parsedInput.academicYearId,
          gradeLevelId: parsedInput.toGradeLevelId,
          subjectId: s.subjectId,
          curriculumType: s.curriculumType,
          gradingPolicyId: s.gradingPolicyId,
          kkm: s.kkm,
          weeklyHours: s.weeklyHours,
          reportOrder: nextOrder,
          isMandatory: s.isMandatory,
        };
      });

    if (toInsert.length > 0) {
      await prisma.gradeSubject.createMany({ data: toInsert, skipDuplicates: true });
    }

    revalidateCurriculumDependents();
    return { copiedCount: toInsert.length };
  });

export const seedGradeSubjectsForLevelAction = createPermissionAction(
  PERMISSIONS.CURRICULUM_MANAGE
)
  .inputSchema(seedGradeSubjectsSchema)
  .action(async ({ parsedInput, ctx }) => {
    const year = await prisma.academicYear.findFirst({
      where: { id: parsedInput.academicYearId, schoolId: ctx.schoolId },
      select: { id: true, curriculumType: true },
    });
    if (!year) throw new ActionError("Tahun ajaran tidak ditemukan.");

    const addedCount = await seedGradeSubjectsForGradeLevel({
      schoolId: ctx.schoolId,
      academicYearId: year.id,
      gradeLevelId: parsedInput.gradeLevelId,
      schoolLevel: ctx.school.level,
      curriculumType: year.curriculumType,
    });

    revalidateCurriculumDependents();
    return { addedCount };
  });

export const copyObjectivesAction = createPermissionAction(
  PERMISSIONS.CURRICULUM_MANAGE
)
  .inputSchema(copyObjectivesSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (parsedInput.fromGradeLevelId === parsedInput.toGradeLevelId) {
      throw new ActionError("Tingkat sumber dan tujuan tidak boleh sama.");
    }

    const [sourceObjs, targetObjs] = await Promise.all([
      prisma.learningObjective.findMany({
        where: {
          schoolId: ctx.schoolId,
          subjectId: parsedInput.subjectId,
          gradeLevelId: parsedInput.fromGradeLevelId,
          isActive: true,
        },
        orderBy: { order: "asc" },
      }),
      prisma.learningObjective.findMany({
        where: {
          schoolId: ctx.schoolId,
          subjectId: parsedInput.subjectId,
          gradeLevelId: parsedInput.toGradeLevelId,
        },
        select: { code: true, order: true },
      }),
    ]);

    if (sourceObjs.length === 0) {
      throw new ActionError("Tidak ada TP/KD aktif pada tingkat & mapel sumber.");
    }

    const existingCodes = new Set(targetObjs.map((o) => o.code.toUpperCase()));
    let order = targetObjs.reduce((max, o) => Math.max(max, o.order), 0);

    const toCreate = sourceObjs
      .filter((o) => !existingCodes.has(o.code.toUpperCase()))
      .map((o) => {
        order++;
        return {
          schoolId: ctx.schoolId,
          subjectId: parsedInput.subjectId,
          gradeLevelId: parsedInput.toGradeLevelId,
          termType: o.termType,
          domain: o.domain,
          code: o.code.toUpperCase(),
          description: o.description,
          shortDescription: o.shortDescription,
          kktp: o.kktp,
          order,
          source: o.source,
        };
      });

    if (toCreate.length > 0) {
      await prisma.learningObjective.createMany({ data: toCreate, skipDuplicates: true });
    }

    revalidateCurriculumDependents();
    return { copiedCount: toCreate.length };
  });
