"use server";

import { revalidatePath } from "next/cache";
import {
  upsertAlumniProfileSchema,
  upsertTkaResultSchema,
} from "@/features/graduation/schemas/graduation.schemas";
import {
  ActionError,
  createAnyPermissionAction,
  createPermissionAction,
} from "@/server/actions/safe-action";
import { PERMISSIONS } from "@/server/authz/permissions";
import { prisma } from "@/server/db/prisma";

const gradAction = createPermissionAction(PERMISSIONS.GRADUATION_MANAGE);
const alumniAction = createAnyPermissionAction([
  PERMISSIONS.GRADUATION_MANAGE,
  PERMISSIONS.STUDENT_MANAGE,
]);

export const upsertTkaResultAction = gradAction
  .inputSchema(upsertTkaResultSchema)
  .action(async ({ parsedInput, ctx }) => {
    const student = await prisma.student.findFirst({
      where: { id: parsedInput.studentId, schoolId: ctx.schoolId },
      select: { id: true },
    });
    if (!student) {
      throw new ActionError("Data siswa tidak ditemukan.");
    }

    const created = await prisma.tkaResult.create({
      data: {
        studentId: student.id,
        year: parsedInput.year,
        subjectName: parsedInput.subjectName,
        score: parsedInput.score,
        category: parsedInput.category ?? null,
        certificateNo: parsedInput.certificateNo ?? null,
      },
    });

    revalidatePath("/app/graduation");
    return { id: created.id };
  });

export const upsertAlumniProfileAction = alumniAction
  .inputSchema(upsertAlumniProfileSchema)
  .action(async ({ parsedInput, ctx }) => {
    const student = await prisma.student.findFirst({
      where: { id: parsedInput.studentId, schoolId: ctx.schoolId },
      select: { id: true },
    });
    if (!student) {
      throw new ActionError("Data alumni tidak ditemukan.");
    }

    await prisma.alumniProfile.upsert({
      where: { studentId: student.id },
      update: {
        activity: parsedInput.activity ?? null,
        institution: parsedInput.institution ?? null,
        contact: parsedInput.contact ?? null,
      },
      create: {
        studentId: student.id,
        activity: parsedInput.activity ?? null,
        institution: parsedInput.institution ?? null,
        contact: parsedInput.contact ?? null,
      },
    });

    revalidatePath("/app/graduation");
    return { studentId: student.id };
  });
