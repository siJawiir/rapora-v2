"use server";

import { revalidatePath } from "next/cache";
import { updateUserRolesSchema } from "@/features/settings/schemas/role.schemas";
import {
  ActionError,
  createAnyPermissionAction,
} from "@/server/actions/safe-action";
import { LOCKED_ADMIN_ROLE_KEYS } from "@/server/authz/permission-catalog";
import { PERMISSIONS } from "@/server/authz/permissions";
import { prisma, recordAuditLog } from "@/server/db/prisma";

export const updateUserRolesAction = createAnyPermissionAction([
  PERMISSIONS.USERS_MANAGE,
  PERMISSIONS.ROLES_MANAGE,
])
  .inputSchema(updateUserRolesSchema)
  .action(async ({ parsedInput, ctx }) => {
    const uniqueRoleIds = Array.from(new Set(parsedInput.roleIds));

    const validRoles = await prisma.role.findMany({
      where: {
        id: { in: uniqueRoleIds },
        OR: [{ schoolId: null }, { schoolId: ctx.schoolId }],
      },
      select: { id: true, key: true, name: true },
    });

    if (validRoles.length !== uniqueRoleIds.length) {
      throw new ActionError("Salah satu peran yang dipilih tidak valid.");
    }

    const willHaveAdmin = validRoles.some((r) =>
      LOCKED_ADMIN_ROLE_KEYS.has(r.key)
    );

    if (parsedInput.userId === ctx.userId && !willHaveAdmin) {
      const actorIsAdmin = ctx.roleKeys.some((k) =>
        LOCKED_ADMIN_ROLE_KEYS.has(k)
      );
      if (actorIsAdmin) {
        throw new ActionError(
          "Anda tidak dapat mencabut peran administrator dari akun Anda sendiri."
        );
      }
    }

    if (!willHaveAdmin) {
      const otherAdmins = await prisma.membership.count({
        where: {
          schoolId: ctx.schoolId,
          status: "ACTIVE",
          userId: { not: parsedInput.userId },
          role: { key: { in: Array.from(LOCKED_ADMIN_ROLE_KEYS) } },
        },
      });
      if (otherAdmins === 0) {
        throw new ActionError(
          "Sekolah harus memiliki minimal satu akun Administrator aktif."
        );
      }
    }

    await prisma.$transaction(async (tx) => {
      await tx.membership.deleteMany({
        where: {
          userId: parsedInput.userId,
          schoolId: ctx.schoolId,
          roleId: { notIn: uniqueRoleIds },
        },
      });

      for (const roleId of uniqueRoleIds) {
        await tx.membership.upsert({
          where: {
            userId_schoolId_roleId: {
              userId: parsedInput.userId,
              schoolId: ctx.schoolId,
              roleId,
            },
          },
          update: { status: "ACTIVE" },
          create: {
            userId: parsedInput.userId,
            schoolId: ctx.schoolId,
            roleId,
            status: "ACTIVE",
          },
        });
      }
    });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "membership.update_roles",
      entityType: "User",
      entityId: parsedInput.userId,
      after: { roles: validRoles.map((r) => r.key) },
    });

    revalidatePath("/app/settings/users");
    revalidatePath("/app/settings/roles");
    revalidatePath("/app", "layout");
    return { userId: parsedInput.userId };
  });
