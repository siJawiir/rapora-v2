"use server";

import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import {
  acceptInvitationSchema,
  createInvitationSchema,
} from "@/features/settings/schemas/settings.schemas";
import { emptyToNull } from "@/lib/utils";
import {
  ActionError,
  actionClient,
  createPermissionAction,
} from "@/server/actions/safe-action";
import { auth } from "@/server/auth/auth";
import { PERMISSIONS } from "@/server/authz/permissions";
import { prisma, recordAuditLog } from "@/server/db/prisma";

export const createInvitationAction = createPermissionAction(
  PERMISSIONS.USERS_MANAGE
)
  .inputSchema(createInvitationSchema)
  .action(async ({ parsedInput, ctx }) => {
    const role = await prisma.role.findFirst({
      where: {
        id: parsedInput.roleId,
        OR: [{ schoolId: null }, { schoolId: ctx.schoolId }],
      },
    });
    if (!role) throw new ActionError("Peran tidak ditemukan.");

    const token = crypto.randomBytes(24).toString("hex");
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    const invitation = await prisma.invitation.create({
      data: {
        schoolId: ctx.schoolId,
        roleId: role.id,
        channel: parsedInput.channel,
        target: parsedInput.target,
        token,
        staffId: emptyToNull(parsedInput.staffId),
        studentId: emptyToNull(parsedInput.studentId),
        guardianId: emptyToNull(parsedInput.guardianId),
        expiresAt,
        createdById: ctx.userId,
      },
    });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "invitation.create",
      entityType: "Invitation",
      entityId: invitation.id,
      after: { roleKey: role.key, target: parsedInput.target },
    });

    revalidatePath("/app/settings/users");
    return { id: invitation.id, token: invitation.token };
  });

export const acceptInvitationAction = actionClient
  .inputSchema(acceptInvitationSchema)
  .action(async ({ parsedInput }) => {
    const invitation = await prisma.invitation.findUnique({
      where: { token: parsedInput.token },
      include: {
        role: true,
        school: { select: { id: true, name: true } },
      },
    });

    if (!invitation) {
      throw new ActionError("Tautan undangan tidak ditemukan.");
    }
    if (invitation.acceptedAt) {
      throw new ActionError("Undangan ini sudah pernah digunakan.");
    }
    if (invitation.expiresAt.getTime() < Date.now()) {
      throw new ActionError(
        "Undangan ini sudah kedaluwarsa. Minta Admin Sekolah membuat undangan baru."
      );
    }

    const signUpRes = await auth.api.signUpEmail({
      body: {
        name: parsedInput.name,
        email: parsedInput.email,
        password: parsedInput.password,
      },
      headers: await headers(),
    });

    const userId = signUpRes.user.id;
    if (!userId) {
      throw new ActionError(
        "Gagal membuat akun. Pastikan email belum terdaftar."
      );
    }

    try {
      await prisma.$transaction(async (tx) => {
        await tx.membership.create({
          data: {
            userId,
            schoolId: invitation.schoolId,
            roleId: invitation.roleId,
            status: "ACTIVE",
          },
        });

        if (invitation.staffId) {
          await tx.staff.update({
            where: { id: invitation.staffId },
            data: { userId },
          });
        }
        if (invitation.studentId) {
          await tx.student.update({
            where: { id: invitation.studentId },
            data: { userId },
          });
        }
        if (invitation.guardianId) {
          await tx.guardian.update({
            where: { id: invitation.guardianId },
            data: { userId },
          });
        }

        await tx.invitation.update({
          where: { id: invitation.id },
          data: { acceptedAt: new Date() },
        });

        await tx.auditLog.create({
          data: {
            schoolId: invitation.schoolId,
            actorId: userId,
            action: "invitation.accept",
            entityType: "Invitation",
            entityId: invitation.id,
            after: { roleKey: invitation.role.key },
          },
        });
      });
    } catch (err) {
      await prisma.user
        .delete({ where: { id: userId } })
        .catch(() => undefined);
      throw err;
    }

    const isPortalRole =
      invitation.role.key === "GUARDIAN" || invitation.role.key === "STUDENT";

    return {
      redirectTo: isPortalRole ? "/portal" : "/app",
    };
  });
