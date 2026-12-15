"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import {
  createTransferInSchema,
  createTransferOutSchema,
} from "@/features/graduation/schemas/graduation.schemas";
import { buildDocumentCode } from "@/features/graduation/utils/promotion-engine";
import { ActionError, createAnyPermissionAction } from "@/server/actions/safe-action";
import { PERMISSIONS } from "@/server/authz/permissions";
import { prisma, recordAuditLog } from "@/server/db/prisma";

const transferAction = createAnyPermissionAction([
  PERMISSIONS.GRADUATION_MANAGE,
  PERMISSIONS.STUDENT_MANAGE,
]);

export const createTransferOutAction = transferAction
  .inputSchema(createTransferOutSchema)
  .action(async ({ parsedInput, ctx }) => {
    const student = await prisma.student.findFirst({
      where: { id: parsedInput.studentId, schoolId: ctx.schoolId, deletedAt: null },
      select: { id: true, fullName: true, status: true },
    });
    if (!student) {
      throw new ActionError("Siswa tidak ditemukan.");
    }
    if (student.status === "TRANSFERRED_OUT") {
      throw new ActionError("Siswa tersebut sudah tercatat mutasi keluar.");
    }

    const transferDate = new Date(`${parsedInput.date}T00:00:00.000Z`);
    const rawNumber = parsedInput.letterNumber?.trim();
    const letterNumber =
      rawNumber && rawNumber.length > 0
        ? rawNumber
        : buildDocumentCode("MUT", transferDate.getUTCFullYear(), randomUUID());

    const transfer = await prisma.$transaction(async (tx) => {
      const created = await tx.studentTransfer.create({
        data: {
          schoolId: ctx.schoolId,
          studentId: student.id,
          direction: "OUT",
          date: transferDate,
          otherSchool: parsedInput.otherSchool,
          reason: parsedInput.reason,
          letterNumber,
          documentFileIds: [],
          status: "APPROVED",
        },
      });

      await tx.student.update({
        where: { id: student.id },
        data: { status: "TRANSFERRED_OUT" },
      });

      await tx.enrollment.updateMany({
        where: { studentId: student.id, schoolId: ctx.schoolId, status: "ACTIVE" },
        data: { status: "MOVED", leftAt: transferDate },
      });

      return created;
    });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "STUDENT_TRANSFER_OUT",
      entityType: "StudentTransfer",
      entityId: transfer.id,
      after: { studentName: student.fullName, otherSchool: parsedInput.otherSchool, letterNumber },
    });

    revalidatePath("/app/graduation");
    revalidatePath("/app/students");
    return { transferId: transfer.id, letterNumber };
  });

export const createTransferInAction = transferAction
  .inputSchema(createTransferInSchema)
  .action(async ({ parsedInput, ctx }) => {
    const transferDate = new Date(`${parsedInput.date}T00:00:00.000Z`);
    const birthDate = new Date(`${parsedInput.birthDate}T00:00:00.000Z`);

    let targetClass: { id: string; academicYearId: string } | null = null;
    if (parsedInput.classGroupId) {
      targetClass = await prisma.classGroup.findFirst({
        where: { id: parsedInput.classGroupId, schoolId: ctx.schoolId },
        select: { id: true, academicYearId: true },
      });
      if (!targetClass) {
        throw new ActionError("Rombel tujuan tidak ditemukan.");
      }
    }

    const result = await prisma.$transaction(async (tx) => {
      const student = await tx.student.create({
        data: {
          schoolId: ctx.schoolId,
          fullName: parsedInput.fullName,
          gender: parsedInput.gender,
          birthPlace: parsedInput.birthPlace ?? null,
          birthDate,
          nis: parsedInput.nis ?? null,
          nisn: parsedInput.nisn ?? null,
          entryDate: transferDate,
          entryType: "TRANSFER_IN",
          previousSchool: parsedInput.otherSchool,
          status: "ACTIVE",
        },
      });

      if (targetClass) {
        await tx.enrollment.create({
          data: {
            schoolId: ctx.schoolId,
            studentId: student.id,
            classGroupId: targetClass.id,
            academicYearId: targetClass.academicYearId,
            status: "ACTIVE",
            joinedAt: transferDate,
          },
        });
      }

      const transfer = await tx.studentTransfer.create({
        data: {
          schoolId: ctx.schoolId,
          studentId: student.id,
          direction: "IN",
          date: transferDate,
          otherSchool: parsedInput.otherSchool,
          reason: parsedInput.reason ?? "Mutasi masuk",
          documentFileIds: [],
          status: "APPROVED",
        },
      });

      return { student, transfer };
    });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "STUDENT_TRANSFER_IN",
      entityType: "StudentTransfer",
      entityId: result.transfer.id,
      after: { fullName: parsedInput.fullName, otherSchool: parsedInput.otherSchool },
    });

    revalidatePath("/app/graduation");
    revalidatePath("/app/students");
    return { studentId: result.student.id, transferId: result.transfer.id };
  });
