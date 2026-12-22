"use server";

import { revalidatePath } from "next/cache";
import {
  toggleStaffStatusSchema,
  upsertStaffSchema,
} from "@/features/staff/schemas/staff.schemas";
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

export const upsertStaffAction = createPermissionAction(
  PERMISSIONS.STAFF_MANAGE
)
  .inputSchema(upsertStaffSchema)
  .action(async ({ parsedInput, ctx }) => {
    const nip = emptyToNull(parsedInput.nip);
    const nikEncrypted = parsedInput.nik
      ? encryptSensitive(parsedInput.nik)
      : undefined;
    const nikHash = parsedInput.nik
      ? hashBlindIndex(parsedInput.nik)
      : undefined;
    const nikMasked = parsedInput.nik
      ? maskNikValue(parsedInput.nik)
      : undefined;

    if (nip) {
      const dupNip = await prisma.staff.findFirst({
        where: {
          schoolId: ctx.schoolId,
          nip,
          ...(parsedInput.id ? { id: { not: parsedInput.id } } : {}),
        },
      });
      if (dupNip) {
        throw new ActionError(`NIP "${nip}" sudah digunakan oleh staf lain.`);
      }
    }

    const basePayload = {
      fullName: parsedInput.fullName,
      frontTitle: emptyToNull(parsedInput.frontTitle),
      backTitle: emptyToNull(parsedInput.backTitle),
      nip,
      nuptk: emptyToNull(parsedInput.nuptk),
      gender: parsedInput.gender,
      phone: emptyToNull(parsedInput.phone),
      email: emptyToNull(parsedInput.email),
      position: emptyToNull(parsedInput.position),
      employmentStatus: parsedInput.employmentStatus ?? null,
      lastEducation: emptyToNull(parsedInput.lastEducation),
    };

    if (parsedInput.id) {
      const existing = await prisma.staff.findFirst({
        where: { id: parsedInput.id, schoolId: ctx.schoolId },
      });
      if (!existing) throw new ActionError("Data guru/staf tidak ditemukan.");

      const updated = await prisma.staff.update({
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
        action: "staff.update",
        entityType: "Staff",
        entityId: updated.id,
        after: { fullName: updated.fullName, nip: updated.nip },
      });

      revalidatePath("/app/staff");
      return { id: updated.id };
    }

    const created = await prisma.staff.create({
      data: {
        schoolId: ctx.schoolId,
        ...basePayload,
        nikEncrypted: nikEncrypted ?? null,
        nikHash: nikHash ?? null,
        nikMasked: nikMasked ?? null,
      },
    });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "staff.create",
      entityType: "Staff",
      entityId: created.id,
      after: { fullName: created.fullName, nip: created.nip },
    });

    revalidatePath("/app/staff");
    return { id: created.id };
  });

export const toggleStaffStatusAction = createPermissionAction(
  PERMISSIONS.STAFF_MANAGE
)
  .inputSchema(toggleStaffStatusSchema)
  .action(async ({ parsedInput, ctx }) => {
    const existing = await prisma.staff.findFirst({
      where: { id: parsedInput.id, schoolId: ctx.schoolId },
    });
    if (!existing) throw new ActionError("Data guru/staf tidak ditemukan.");

    await prisma.staff.update({
      where: { id: existing.id },
      data: { status: parsedInput.status },
    });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "staff.status",
      entityType: "Staff",
      entityId: existing.id,
      after: { status: parsedInput.status },
    });

    revalidatePath("/app/staff");
    return { id: existing.id };
  });
