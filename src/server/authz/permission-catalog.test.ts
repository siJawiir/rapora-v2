import { describe, expect, it } from "vitest";
import {
  ALL_ASSIGNABLE_PERMISSIONS,
  LOCKED_ADMIN_ROLE_KEYS,
} from "@/server/authz/permission-catalog";
import {
  expandImpliedPermissions,
  isValidAssignablePermission,
  togglePermissionWithImplies,
} from "@/server/authz/permission-catalog-helpers";
import { PERMISSIONS } from "@/server/authz/permissions";

describe("Permission Catalog & Helpers", () => {
  it("mencakup seluruh permission kecuali wildcard ALL", () => {
    const allDefined = Object.values(PERMISSIONS).filter(
      (p) => p !== PERMISSIONS.ALL
    );

    expect(ALL_ASSIGNABLE_PERMISSIONS).toHaveLength(allDefined.length);
    for (const perm of allDefined) {
      expect(isValidAssignablePermission(perm)).toBe(true);
    }
    expect(isValidAssignablePermission(PERMISSIONS.ALL)).toBe(false);
    expect(LOCKED_ADMIN_ROLE_KEYS.has("SCHOOL_ADMIN")).toBe(true);
    expect(LOCKED_ADMIN_ROLE_KEYS.has("FOUNDATION_ADMIN")).toBe(true);
  });

  it("expandImpliedPermissions menyaring wildcard/invalid dan otomatis menyertakan izin baca", () => {
    const expanded = expandImpliedPermissions([
      PERMISSIONS.ALL,
      "unknown:perm",
      PERMISSIONS.STUDENT_MANAGE,
      PERMISSIONS.REPORT_APPROVE,
    ]);

    expect(expanded).not.toContain(PERMISSIONS.ALL);
    expect(expanded).toContain(PERMISSIONS.STUDENT_MANAGE);
    expect(expanded).toContain(PERMISSIONS.STUDENT_READ);
    expect(expanded).toContain(PERMISSIONS.REPORT_APPROVE);
    expect(expanded).toContain(PERMISSIONS.REPORT_READ);
  });

  it("togglePermissionWithImplies menambah izin turunan saat aktif dan mencabut dependensi saat dinonaktifkan", () => {
    const enabled = togglePermissionWithImplies(
      [],
      PERMISSIONS.CLASS_MANAGE,
      true
    );
    expect(enabled).toContain(PERMISSIONS.CLASS_MANAGE);
    expect(enabled).toContain(PERMISSIONS.CLASS_READ);

    const disabledRead = togglePermissionWithImplies(
      enabled,
      PERMISSIONS.CLASS_READ,
      false
    );
    expect(disabledRead).not.toContain(PERMISSIONS.CLASS_READ);
    expect(disabledRead).not.toContain(PERMISSIONS.CLASS_MANAGE);
  });
});
