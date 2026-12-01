"use server";

import { revalidatePath } from "next/cache";
import {
  enrollStudentsSchema,
  removeEnrollmentSchema,
  upsertClassGroupSchema,
} from "@/features/classes/schemas/class.schemas";
import { emptyToNull } from "@/lib/utils";
import {
  ActionError,
  createPermissionAction,
} from "@/server/actions/safe-action";
import { PERMISSIONS } from "@/server/authz/permissions";
import { prisma, recordAuditLog } from "@/server/db/prisma";

export const upsertClassGroupAction = createPermissionAction(
  PERMISSIONS.CLASS_MANAGE
)
  .inputSchema(upsertClassGroupSchema)
  .action(async ({ parsedInput, ctx }) => {
    const dup = await prisma.classGroup.findFirst({
      where: {
        schoolId: ctx.schoolId,
        academicYearId: parsedInput.academicYearId,
        name: parsedInput.name,
        ...(parsedInput.id ? { id: { not: parsedInput.id } } : {}),
      },
    });
    if (dup) {
      throw new ActionError(
        `Rombel "${parsedInput.name}" sudah ada pada tahun ajaran ini.`
      );
    }

    const program = emptyToNull(parsedInput.program);
    const homeroomStaffId = emptyToNull(parsedInput.homeroomStaffId);

    if (parsedInput.id) {
      const existing = await prisma.classGroup.findFirst({
        where: { id: parsedInput.id, schoolId: ctx.schoolId },
      });
      if (!existing) throw new ActionError("Rombel tidak ditemukan.");

      const updated = await prisma.classGroup.update({
        where: { id: existing.id },
        data: {
          gradeLevelId: parsedInput.gradeLevelId,
          name: parsedInput.name,
          program,
          homeroomStaffId,
          capacity: parsedInput.capacity ?? null,
        },
      });
      revalidatePath("/app/classes");
      revalidatePath(`/app/classes/${updated.id}`);
      return { id: updated.id };
    }

    const created = await prisma.classGroup.create({
      data: {
        schoolId: ctx.schoolId,
        academicYearId: parsedInput.academicYearId,
        gradeLevelId: parsedInput.gradeLevelId,
        name: parsedInput.name,
        program,
        homeroomStaffId,
        capacity: parsedInput.capacity ?? null,
      },
    });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "class_group.create",
      entityType: "ClassGroup",
      entityId: created.id,
      after: { name: created.name },
    });

    revalidatePath("/app/classes");
    return { id: created.id };
  });

export const enrollStudentsAction = createPermissionAction(
  PERMISSIONS.CLASS_MANAGE
)
  .inputSchema(enrollStudentsSchema)
  .action(async ({ parsedInput, ctx }) => {
    const classGroup = await prisma.classGroup.findFirst({
      where: { id: parsedInput.classGroupId, schoolId: ctx.schoolId },
    });
    if (!classGroup) throw new ActionError("Rombel tidak ditemukan.");

    const existingCount = await prisma.enrollment.count({
      where: { classGroupId: classGroup.id, status: "ACTIVE" },
    });

    await prisma.$transaction(async (tx) => {
      let nextRoll = existingCount + 1;
      for (const studentId of parsedInput.studentIds) {
        const student = await tx.student.findFirst({
          where: { id: studentId, schoolId: ctx.schoolId },
          select: { id: true },
        });
        if (!student) continue;

        await tx.enrollment.upsert({
          where: {
            studentId_academicYearId_classGroupId: {
              studentId,
              academicYearId: classGroup.academicYearId,
              classGroupId: classGroup.id,
            },
          },
          update: { status: "ACTIVE", leftAt: null },
          create: {
            schoolId: ctx.schoolId,
            studentId,
            classGroupId: classGroup.id,
            academicYearId: classGroup.academicYearId,
            rollNumber: nextRoll++,
            status: "ACTIVE",
            joinedAt: new Date(),
          },
        });
      }
    });

    revalidatePath(`/app/classes/${classGroup.id}`);
    revalidatePath("/app/classes");
    revalidatePath("/app/students");
    return { enrolled: parsedInput.studentIds.length };
  });

export const removeEnrollmentAction = createPermissionAction(
  PERMISSIONS.CLASS_MANAGE
)
  .inputSchema(removeEnrollmentSchema)
  .action(async ({ parsedInput, ctx }) => {
    const enrollment = await prisma.enrollment.findFirst({
      where: {
        id: parsedInput.enrollmentId,
        classGroupId: parsedInput.classGroupId,
        schoolId: ctx.schoolId,
      },
    });
    if (!enrollment) {
      throw new ActionError("Penempatan siswa tidak ditemukan.");
    }

    await prisma.enrollment.update({
      where: { id: enrollment.id },
      data: { status: "WITHDRAWN", leftAt: new Date() },
    });

    revalidatePath(`/app/classes/${parsedInput.classGroupId}`);
    revalidatePath("/app/students");
    return { id: enrollment.id };
  });
