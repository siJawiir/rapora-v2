"use server";

import { revalidatePath } from "next/cache";
import {
  assignHomeroomSubjectsSchema,
  deleteTeachingAssignmentSchema,
  upsertTeachingAssignmentSchema,
} from "@/features/classes/schemas/class.schemas";
import {
  ActionError,
  createPermissionAction,
} from "@/server/actions/safe-action";
import { PERMISSIONS } from "@/server/authz/permissions";
import { prisma, recordAuditLog } from "@/server/db/prisma";

export const upsertTeachingAssignmentAction = createPermissionAction(
  PERMISSIONS.CLASS_MANAGE
)
  .inputSchema(upsertTeachingAssignmentSchema)
  .action(async ({ parsedInput, ctx }) => {
    const classGroup = await prisma.classGroup.findFirst({
      where: { id: parsedInput.classGroupId, schoolId: ctx.schoolId },
    });
    if (!classGroup) throw new ActionError("Rombel tidak ditemukan.");

    const existing = await prisma.teachingAssignment.findFirst({
      where: {
        schoolId: ctx.schoolId,
        academicYearId: classGroup.academicYearId,
        classGroupId: classGroup.id,
        subjectId: parsedInput.subjectId,
        termId: null,
      },
    });

    if (existing) {
      await prisma.teachingAssignment.update({
        where: { id: existing.id },
        data: { staffId: parsedInput.staffId },
      });
    } else {
      await prisma.teachingAssignment.create({
        data: {
          schoolId: ctx.schoolId,
          academicYearId: classGroup.academicYearId,
          termId: null,
          staffId: parsedInput.staffId,
          classGroupId: classGroup.id,
          subjectId: parsedInput.subjectId,
          isPrimary: true,
        },
      });
    }

    revalidatePath(`/app/classes/${classGroup.id}`);
    return { classGroupId: classGroup.id };
  });

export const assignHomeroomSubjectsAction = createPermissionAction(
  PERMISSIONS.CLASS_MANAGE
)
  .inputSchema(assignHomeroomSubjectsSchema)
  .action(async ({ parsedInput, ctx }) => {
    const classGroup = await prisma.classGroup.findFirst({
      where: { id: parsedInput.classGroupId, schoolId: ctx.schoolId },
    });
    if (!classGroup) throw new ActionError("Rombel tidak ditemukan.");
    if (!classGroup.homeroomStaffId) {
      throw new ActionError(
        "Rombel ini belum memiliki Wali Kelas. Pilih Wali Kelas terlebih dahulu."
      );
    }

    const homeroomId = classGroup.homeroomStaffId;
    const uniqueSubjectIds = Array.from(new Set(parsedInput.subjectIds));

    await prisma.$transaction(async (tx) => {
      const existingRows = await tx.teachingAssignment.findMany({
        where: {
          schoolId: ctx.schoolId,
          academicYearId: classGroup.academicYearId,
          classGroupId: classGroup.id,
          subjectId: { in: uniqueSubjectIds },
          termId: null,
        },
        select: { id: true, subjectId: true },
      });

      const existingSubjectIds = new Set(existingRows.map((r) => r.subjectId));

      if (existingRows.length > 0) {
        await tx.teachingAssignment.updateMany({
          where: { id: { in: existingRows.map((r) => r.id) } },
          data: { staffId: homeroomId },
        });
      }

      const missingSubjectIds = uniqueSubjectIds.filter(
        (subjectId) => !existingSubjectIds.has(subjectId)
      );

      if (missingSubjectIds.length > 0) {
        await tx.teachingAssignment.createMany({
          data: missingSubjectIds.map((subjectId) => ({
            schoolId: ctx.schoolId,
            academicYearId: classGroup.academicYearId,
            termId: null,
            staffId: homeroomId,
            classGroupId: classGroup.id,
            subjectId,
            isPrimary: true,
          })),
          skipDuplicates: true,
        });
      }
    });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "teaching_assignment.homeroom_bulk",
      entityType: "ClassGroup",
      entityId: classGroup.id,
      after: { subjectCount: parsedInput.subjectIds.length },
    });

    revalidatePath(`/app/classes/${classGroup.id}`);
    return { count: parsedInput.subjectIds.length };
  });

export const deleteTeachingAssignmentAction = createPermissionAction(
  PERMISSIONS.CLASS_MANAGE
)
  .inputSchema(deleteTeachingAssignmentSchema)
  .action(async ({ parsedInput, ctx }) => {
    await prisma.teachingAssignment.deleteMany({
      where: {
        id: parsedInput.id,
        classGroupId: parsedInput.classGroupId,
        schoolId: ctx.schoolId,
      },
    });
    revalidatePath(`/app/classes/${parsedInput.classGroupId}`);
    return { id: parsedInput.id };
  });
