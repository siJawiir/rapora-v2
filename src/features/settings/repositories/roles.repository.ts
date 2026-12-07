import { LOCKED_ADMIN_ROLE_KEYS } from "@/server/authz/permission-catalog";
import { prisma } from "@/server/db/prisma";

export interface EffectiveSchoolRole {
  id: string;
  key: string;
  name: string;
  description: string | null;
  permissions: string[];
  schoolId: string | null;
  isSystem: boolean;
  baseRoleKey: string | null;
  isLocked: boolean;
  isOverridden: boolean;
  memberCount: number;
}

function getRoleSortRank(role: EffectiveSchoolRole): number {
  if (role.isLocked) return 0;
  if (role.isSystem || role.isOverridden) return 1;
  return 2;
}

export async function resolveEffectiveSchoolRoles(
  schoolId: string
): Promise<EffectiveSchoolRole[]> {
  const rawRoles = await prisma.role.findMany({
    where: { OR: [{ schoolId: null }, { schoolId }] },
    include: {
      _count: {
        select: {
          memberships: { where: { schoolId, status: "ACTIVE" } },
        },
      },
    },
    orderBy: { name: "asc" },
  });

  const byKey = new Map<
    string,
    {
      globalRole: (typeof rawRoles)[number] | null;
      schoolRole: (typeof rawRoles)[number] | null;
    }
  >();

  for (const r of rawRoles) {
    const entry = byKey.get(r.key) ?? { globalRole: null, schoolRole: null };
    if (r.schoolId === null) {
      entry.globalRole = r;
    } else {
      entry.schoolRole = r;
    }
    byKey.set(r.key, entry);
  }

  const resolved: EffectiveSchoolRole[] = [];
  for (const entry of byKey.values()) {
    const active = entry.schoolRole ?? entry.globalRole;
    if (!active) continue;

    const totalMembers =
      (entry.schoolRole?._count.memberships ?? 0) +
      (entry.globalRole?._count.memberships ?? 0);

    resolved.push({
      id: active.id,
      key: active.key,
      name: active.name,
      description: active.description,
      permissions: active.permissions,
      schoolId: active.schoolId,
      isSystem: active.isSystem,
      baseRoleKey: active.baseRoleKey,
      isLocked: LOCKED_ADMIN_ROLE_KEYS.has(active.key),
      isOverridden: Boolean(entry.schoolRole && active.baseRoleKey),
      memberCount: totalMembers,
    });
  }

  return resolved.sort((a, b) => {
    const rankDiff = getRoleSortRank(a) - getRoleSortRank(b);
    if (rankDiff !== 0) return rankDiff;
    return a.name.localeCompare(b.name, "id");
  });
}
