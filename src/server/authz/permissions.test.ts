import { describe, expect, it } from "vitest";
import {
  canAccessStudent,
  canCompileClassReport,
  canWriteTeachingAssignment,
  hasPermission,
  PERMISSIONS,
  type AuthzContext,
} from "./permissions";
import { DEFAULT_ROLE_PERMISSIONS } from "./role-presets";

describe("Authorization & RBAC Engine", () => {
  const adminCtx: AuthzContext = {
    userId: "u-admin",
    schoolId: "s-1",
    permissions: DEFAULT_ROLE_PERMISSIONS.SCHOOL_ADMIN.permissions,
  };

  const teacherCtx: AuthzContext = {
    userId: "u-teacher",
    schoolId: "s-1",
    permissions: DEFAULT_ROLE_PERMISSIONS.TEACHER.permissions,
    staffId: "st-1",
    homeroomClassGroupIds: ["cls-5a"],
    teachingAssignmentIds: ["ta-mtk-5a"],
  };

  const guardianCtx: AuthzContext = {
    userId: "u-ortu",
    schoolId: "s-1",
    permissions: DEFAULT_ROLE_PERMISSIONS.GUARDIAN.permissions,
    guardianId: "g-1",
    linkedStudentIds: ["stu-anak-1"],
  };

  it("Admin memiliki akses penuh ke seluruh fitur", () => {
    expect(hasPermission(adminCtx, PERMISSIONS.SCHOOL_MANAGE)).toBe(true);
    expect(hasPermission(adminCtx, PERMISSIONS.REPORT_PUBLISH)).toBe(true);
    expect(hasPermission(adminCtx, PERMISSIONS.COUNSELING_MANAGE)).toBe(true);
    expect(canWriteTeachingAssignment(adminCtx, "any-assignment")).toBe(true);
    expect(canCompileClassReport(adminCtx, "any-class")).toBe(true);
  });

  it("Guru hanya bisa menilai penugasan miliknya dan mengompilasi rapor kelas perwaliannya", () => {
    expect(canWriteTeachingAssignment(teacherCtx, "ta-mtk-5a")).toBe(true);
    expect(canWriteTeachingAssignment(teacherCtx, "ta-ipa-6b")).toBe(false);
    expect(canCompileClassReport(teacherCtx, "cls-5a")).toBe(true);
    expect(canCompileClassReport(teacherCtx, "cls-6b")).toBe(false);
    expect(hasPermission(teacherCtx, PERMISSIONS.REPORT_PUBLISH)).toBe(false);
  });

  it("Orang tua hanya bisa mengakses data anaknya sendiri (mencegah IDOR)", () => {
    expect(canAccessStudent(guardianCtx, "stu-anak-1")).toBe(true);
    expect(canAccessStudent(guardianCtx, "stu-anak-lain")).toBe(false);
    expect(hasPermission(guardianCtx, PERMISSIONS.ASSESSMENT_WRITE_OWN)).toBe(false);
  });
});
