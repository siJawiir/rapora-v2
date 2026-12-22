"use server";

import { revalidatePath } from "next/cache";
import {
  addStudentGuardianSchema,
  upsertStudentSchema,
} from "@/features/students/schemas/student.schemas";
import { maskNikValue } from "@/lib/nik-mask";
import { emptyToNull } from "@/lib/utils";
import {
  ActionError,
  createPermissionAction,
} from "@/server/actions/safe-action";
import { PERMISSIONS } from "@/server/authz/permissions";
import {
  encryptSensitive,
  hashBlindIndex,
} from "@/server/crypto/encryption";
import { prisma, recordAuditLog } from "@/server/db/prisma";

async function assertUniqueStudentIds(
  schoolId: string,
  nis: string | null,
  nisn: string | null,
  excludeId?: string
): Promise<void> {
  if (nis) {
    const dupNis = await prisma.student.findFirst({
      where: { schoolId, nis, ...(excludeId ? { id: { not: excludeId } } : {}) },
    });
    if (dupNis) throw new ActionError(`NIS "${nis}" sudah terdaftar.`);
  }
  if (nisn) {
    const dupNisn = await prisma.student.findFirst({
      where: {
        schoolId,
        nisn,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
    });
    if (dupNisn) throw new ActionError(`NISN "${nisn}" sudah terdaftar.`);
  }
}

export const upsertStudentAction = createPermissionAction(
  PERMISSIONS.STUDENT_MANAGE
)
  .inputSchema(upsertStudentSchema)
  .action(async ({ parsedInput, ctx }) => {
    const nis = emptyToNull(parsedInput.nis);
    const nisn = emptyToNull(parsedInput.nisn);
    const nikEncrypted = parsedInput.nik
      ? encryptSensitive(parsedInput.nik)
      : undefined;
    const nikHash = parsedInput.nik
      ? hashBlindIndex(parsedInput.nik)
      : undefined;
    const nikMasked = parsedInput.nik
      ? maskNikValue(parsedInput.nik)
      : undefined;

    await assertUniqueStudentIds(ctx.schoolId, nis, nisn, parsedInput.id);

    const basePayload = {
      fullName: parsedInput.fullName,
      nickname: emptyToNull(parsedInput.nickname),
      nis,
      nisn,
      gender: parsedInput.gender,
      birthPlace: emptyToNull(parsedInput.birthPlace),
      birthDate: new Date(parsedInput.birthDate),
      religion: parsedInput.religion,
      address: emptyToNull(parsedInput.address),
      phone: emptyToNull(parsedInput.phone),
      entryType: parsedInput.entryType,
      previousSchool: emptyToNull(parsedInput.previousSchool),
    };

    if (parsedInput.id) {
      const existing = await prisma.student.findFirst({
        where: { id: parsedInput.id, schoolId: ctx.schoolId },
      });
      if (!existing) throw new ActionError("Data siswa tidak ditemukan.");

      const updated = await prisma.student.update({
        where: { id: existing.id },
        data: {
          ...basePayload,
          ...(nikEncrypted !== undefined
            ? { nikEncrypted, nikHash, nikMasked }
            : {}),
        },
      });

      await recordAuditLog({
        schoolId: ctx.schoolId,
        actorId: ctx.userId,
        action: "student.update",
        entityType: "Student",
        entityId: updated.id,
        after: { fullName: updated.fullName, nisn: updated.nisn },
      });

      revalidatePath("/app/students");
      revalidatePath(`/app/students/${updated.id}`);
      return { id: updated.id };
    }

    const created = await prisma.$transaction(async (tx) => {
      const student = await tx.student.create({
        data: {
          schoolId: ctx.schoolId,
          ...basePayload,
          nikEncrypted: nikEncrypted ?? null,
          nikHash: nikHash ?? null,
          nikMasked: nikMasked ?? null,
          entryDate: new Date(),
        },
      });

      const guardianName = emptyToNull(parsedInput.guardianFullName);
      if (guardianName) {
        const gPhone = emptyToNull(parsedInput.guardianPhone);
        let guardian = gPhone
          ? await tx.guardian.findFirst({
              where: { schoolId: ctx.schoolId, phone: gPhone },
            })
          : null;

        guardian ??= await tx.guardian.create({
          data: {
            schoolId: ctx.schoolId,
            fullName: guardianName,
            phone: gPhone,
            occupation: emptyToNull(parsedInput.guardianOccupation),
            address: basePayload.address,
          },
        });

        await tx.studentGuardian.create({
          data: {
            studentId: student.id,
            guardianId: guardian.id,
            relationship: parsedInput.guardianRelationship,
            isPrimary: true,
            receivesNotification: true,
          },
        });
      }

      return student;
    });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "student.create",
      entityType: "Student",
      entityId: created.id,
      after: { fullName: created.fullName, nisn: created.nisn },
    });

    revalidatePath("/app/students");
    return { id: created.id };
  });

export const addStudentGuardianAction = createPermissionAction(
  PERMISSIONS.STUDENT_MANAGE
)
  .inputSchema(addStudentGuardianSchema)
  .action(async ({ parsedInput, ctx }) => {
    const student = await prisma.student.findFirst({
      where: { id: parsedInput.studentId, schoolId: ctx.schoolId },
    });
    if (!student) throw new ActionError("Siswa tidak ditemukan.");

    await prisma.$transaction(async (tx) => {
      const gPhone = emptyToNull(parsedInput.phone);
      let guardian = gPhone
        ? await tx.guardian.findFirst({
            where: { schoolId: ctx.schoolId, phone: gPhone },
          })
        : null;

      guardian ??= await tx.guardian.create({
        data: {
          schoolId: ctx.schoolId,
          fullName: parsedInput.fullName,
          phone: gPhone,
          email: emptyToNull(parsedInput.email),
          occupation: emptyToNull(parsedInput.occupation),
        },
      });

      if (parsedInput.isPrimary) {
        await tx.studentGuardian.updateMany({
          where: { studentId: student.id },
          data: { isPrimary: false },
        });
      }

      await tx.studentGuardian.upsert({
        where: {
          studentId_guardianId: {
            studentId: student.id,
            guardianId: guardian.id,
          },
        },
        update: {
          relationship: parsedInput.relationship,
          isPrimary: parsedInput.isPrimary,
        },
        create: {
          studentId: student.id,
          guardianId: guardian.id,
          relationship: parsedInput.relationship,
          isPrimary: parsedInput.isPrimary,
          receivesNotification: true,
        },
      });
    });

    revalidatePath(`/app/students/${student.id}`);
    revalidatePath("/app/students");
    return { studentId: student.id };
  });
