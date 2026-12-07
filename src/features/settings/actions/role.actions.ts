"use server";

import { revalidatePath } from "next/cache";
import {
  generateCustomRoleKey,
  repointSchoolRoleReferences,
} from "@/features/settings/actions/role-repoint";
import {
  createCustomRoleSchema,
  deleteCustomRoleSchema,
  resetSystemRoleSchema,
  updateRolePermissionsSchema,
} from "@/features/settings/schemas/role.schemas";
import { emptyToNull } from "@/lib/utils";
import {
  ActionError,
  createPermissionAction,
} from "@/server/actions/safe-action";
import { LOCKED_ADMIN_ROLE_KEYS } from "@/server/authz/permission-catalog";
import { expandImpliedPermissions } from "@/server/authz/permission-catalog-helpers";
import { PERMISSIONS } from "@/server/authz/permissions";
import { prisma, recordAuditLog } from "@/server/db/prisma";

function revalidateRolePaths(): void {
  revalidatePath("/app/settings/roles");
  revalidatePath("/app/settings/users");
  revalidatePath("/app", "layout");
}

export const createCustomRoleAction = createPermissionAction(
  PERMISSIONS.ROLES_MANAGE
)
  .inputSchema(createCustomRoleSchema)
  .action(async ({ parsedInput, ctx }) => {
    let initialPermissions = parsedInput.permissions;
    if (parsedInput.copyFromRoleId && initialPermissions.length === 0) {
      const source = await prisma.role.findFirst({
        where: {
          id: parsedInput.copyFromRoleId,
          OR: [{ schoolId: null }, { schoolId: ctx.schoolId }],
        },
        select: { permissions: true },
      });
      if (source) {
        initialPermissions = source.permissions;
      }
    }

    const sanitized = expandImpliedPermissions(initialPermissions);
    const key = await generateCustomRoleKey(ctx.schoolId, parsedInput.name);

    const created = await prisma.role.create({
      data: {
        schoolId: ctx.schoolId,
        key,
        name: parsedInput.name,
        description: emptyToNull(parsedInput.description),
        permissions: sanitized,
        isSystem: false,
        baseRoleKey: null,
      },
    });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "role.create",
      entityType: "Role",
      entityId: created.id,
      after: { key: created.key, name: created.name, count: sanitized.length },
    });

    revalidateRolePaths();
    return { id: created.id };
  });

export const updateRolePermissionsAction = createPermissionAction(
  PERMISSIONS.ROLES_MANAGE
)
  .inputSchema(updateRolePermissionsSchema)
  .action(async ({ parsedInput, ctx }) => {
    const target = await prisma.role.findFirst({
      where: {
        id: parsedInput.roleId,
        OR: [{ schoolId: null }, { schoolId: ctx.schoolId }],
      },
    });
    if (!target) throw new ActionError("Peran tidak ditemukan.");

    if (LOCKED_ADMIN_ROLE_KEYS.has(target.key)) {
      throw new ActionError(
        "Peran administrator utama tidak dapat dimodifikasi untuk menjaga akses sistem."
      );
    }

    const sanitized = expandImpliedPermissions(parsedInput.permissions);
    const description = emptyToNull(parsedInput.description);

    const savedId = await prisma.$transaction(async (tx) => {
      if (target.schoolId === null) {
        const override = await tx.role.upsert({
          where: {
            schoolId_key: { schoolId: ctx.schoolId, key: target.key },
          },
          update: {
            name: parsedInput.name,
            description,
            permissions: sanitized,
            baseRoleKey: target.key,
          },
          create: {
            schoolId: ctx.schoolId,
            key: target.key,
            name: parsedInput.name,
            description,
            permissions: sanitized,
            isSystem: false,
            baseRoleKey: target.key,
          },
        });
        await repointSchoolRoleReferences(
          tx,
          ctx.schoolId,
          target.id,
          override.id
        );
        return override.id;
      }

      const updated = await tx.role.update({
        where: { id: target.id },
        data: {
          name: parsedInput.name,
          description,
          permissions: sanitized,
        },
      });
      return updated.id;
    });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "role.update",
      entityType: "Role",
      entityId: savedId,
      after: {
        key: target.key,
        name: parsedInput.name,
        permissionCount: sanitized.length,
      },
    });

    revalidateRolePaths();
    return { id: savedId };
  });

export const resetSystemRoleAction = createPermissionAction(
  PERMISSIONS.ROLES_MANAGE
)
  .inputSchema(resetSystemRoleSchema)
  .action(async ({ parsedInput, ctx }) => {
    const target = await prisma.role.findFirst({
      where: { id: parsedInput.roleId, schoolId: ctx.schoolId },
    });
    if (!target?.baseRoleKey) {
      throw new ActionError("Peran ini bukan hasil penyesuaian preset bawaan.");
    }

    const globalRole = await prisma.role.findFirst({
      where: { schoolId: null, key: target.baseRoleKey },
    });
    if (!globalRole) {
      throw new ActionError("Preset bawaan tidak ditemukan.");
    }

    await prisma.$transaction(async (tx) => {
      await repointSchoolRoleReferences(
        tx,
        ctx.schoolId,
        target.id,
        globalRole.id
      );
      await tx.role.delete({ where: { id: target.id } });
    });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "role.reset",
      entityType: "Role",
      entityId: globalRole.id,
      after: { key: globalRole.key },
    });

    revalidateRolePaths();
    return { id: globalRole.id };
  });

export const deleteCustomRoleAction = createPermissionAction(
  PERMISSIONS.ROLES_MANAGE
)
  .inputSchema(deleteCustomRoleSchema)
  .action(async ({ parsedInput, ctx }) => {
    const target = await prisma.role.findFirst({
      where: {
        id: parsedInput.roleId,
        schoolId: ctx.schoolId,
        isSystem: false,
        baseRoleKey: null,
      },
      include: {
        _count: {
          select: {
            memberships: { where: { schoolId: ctx.schoolId } },
            invitations: {
              where: { schoolId: ctx.schoolId, acceptedAt: null },
            },
          },
        },
      },
    });

    if (!target) {
      throw new ActionError("Peran khusus sekolah tidak ditemukan.");
    }

    if (target._count.memberships > 0 || target._count.invitations > 0) {
      throw new ActionError(
        "Peran masih digunakan oleh pengguna atau undangan aktif. Pindahkan peran mereka terlebih dahulu."
      );
    }

    await prisma.role.delete({ where: { id: target.id } });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "role.delete",
      entityType: "Role",
      entityId: target.id,
      after: { key: target.key, name: target.name },
    });

    revalidateRolePaths();
    return { id: target.id };
  });
