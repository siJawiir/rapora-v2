import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/server/db/prisma";

export async function generateCustomRoleKey(
  schoolId: string,
  name: string
): Promise<string> {
  const slug = name
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 32);

  const base = `CUSTOM_${slug || "ROLE"}`;
  let candidate = base;
  let suffix = 1;

  for (;;) {
    const existing = await prisma.role.findFirst({
      where: {
        key: candidate,
        OR: [{ schoolId: null }, { schoolId }],
      },
      select: { id: true },
    });
    if (!existing) return candidate;
    suffix += 1;
    candidate = `${base}_${suffix}`;
  }
}

export async function repointSchoolRoleReferences(
  tx: Prisma.TransactionClient,
  schoolId: string,
  fromRoleId: string,
  toRoleId: string
): Promise<void> {
  if (fromRoleId === toRoleId) return;

  await tx.invitation.updateMany({
    where: { schoolId, roleId: fromRoleId },
    data: { roleId: toRoleId },
  });

  const existingMemberships = await tx.membership.findMany({
    where: { schoolId, roleId: fromRoleId },
    select: { id: true, userId: true },
  });

  if (existingMemberships.length === 0) return;

  const userIds = existingMemberships.map((m) => m.userId);
  const duplicates = await tx.membership.findMany({
    where: {
      schoolId,
      roleId: toRoleId,
      userId: { in: userIds },
    },
    select: { userId: true },
  });

  const duplicateUserIds = new Set(duplicates.map((d) => d.userId));
  const deleteIds: string[] = [];
  const updateIds: string[] = [];

  for (const m of existingMemberships) {
    if (duplicateUserIds.has(m.userId)) {
      deleteIds.push(m.id);
    } else {
      updateIds.push(m.id);
    }
  }

  if (deleteIds.length > 0) {
    await tx.membership.deleteMany({
      where: { id: { in: deleteIds } },
    });
  }
  if (updateIds.length > 0) {
    await tx.membership.updateMany({
      where: { id: { in: updateIds } },
      data: { roleId: toRoleId },
    });
  }
}
