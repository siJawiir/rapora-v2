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

  for (const m of existingMemberships) {
    const duplicate = await tx.membership.findUnique({
      where: {
        userId_schoolId_roleId: {
          userId: m.userId,
          schoolId,
          roleId: toRoleId,
        },
      },
      select: { id: true },
    });

    if (duplicate) {
      await tx.membership.delete({ where: { id: m.id } });
    } else {
      await tx.membership.update({
        where: { id: m.id },
        data: { roleId: toRoleId },
      });
    }
  }
}
