import {
  ALL_ASSIGNABLE_PERMISSIONS,
  PERMISSION_CATALOG,
} from "@/server/authz/permission-catalog";
import { PERMISSIONS, type Permission } from "@/server/authz/permissions";

const ITEM_MAP = new Map(
  PERMISSION_CATALOG.flatMap((g) => g.items.map((item) => [item.key, item]))
);

const VALID_SET = new Set<string>(ALL_ASSIGNABLE_PERMISSIONS);

export function isValidAssignablePermission(key: string): key is Permission {
  return key !== PERMISSIONS.ALL && VALID_SET.has(key);
}

export function expandImpliedPermissions(
  selected: readonly string[]
): Permission[] {
  const result = new Set<Permission>();
  const queue: Permission[] = [];

  for (const raw of selected) {
    if (isValidAssignablePermission(raw) && !result.has(raw)) {
      result.add(raw);
      queue.push(raw);
    }
  }

  while (queue.length > 0) {
    const current = queue.shift();
    if (!current) continue;
    const item = ITEM_MAP.get(current);
    if (!item?.implies) continue;

    for (const implied of item.implies) {
      if (!result.has(implied)) {
        result.add(implied);
        queue.push(implied);
      }
    }
  }

  return ALL_ASSIGNABLE_PERMISSIONS.filter((p) => result.has(p));
}

export function togglePermissionWithImplies(
  current: readonly string[],
  target: Permission,
  checked: boolean
): Permission[] {
  if (!isValidAssignablePermission(target)) {
    return expandImpliedPermissions(current);
  }

  if (checked) {
    return expandImpliedPermissions([...current, target]);
  }

  const nextSet = new Set<Permission>(expandImpliedPermissions(current));
  nextSet.delete(target);

  for (const item of ITEM_MAP.values()) {
    if (item.implies?.includes(target)) {
      nextSet.delete(item.key);
    }
  }

  return expandImpliedPermissions(Array.from(nextSet));
}
