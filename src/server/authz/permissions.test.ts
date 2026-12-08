import { describe, expect, it } from "vitest";
import {
  canAccessClassReport,
  canAccessStudent,
  canApproveClassLeave,
  canCompileClassReport,
  canManageAssignmentObjectives,
  canReadAllSchoolReports,
  canWriteClassAttendance,
  canWriteTeachingAssignment,
  hasPermission,
  PERMISSIONS,
  type AuthzContext,
} from "./permissions";
import { DEFAULT_ROLE_PERMISSIONS } from "./role-presets";

function makeCtx(
  permissions: readonly string[],
  extra?: Partial<AuthzContext>
): AuthzContext {
  return {
    userId: "u-test",
    schoolId: "s-1",
    permissions,
    ...extra,
  };
}

describe("Authorization & RBAC Engine", () => {
  const adminCtx = makeCtx(DEFAULT_ROLE_PERMISSIONS.SCHOOL_ADMIN.permissions);
  const teacherCtx = makeCtx(DEFAULT_ROLE_PERMISSIONS.TEACHER.permissions, {
    staffId: "st-1",
    homeroomClassGroupIds: ["cls-5a"],
    teachingAssignmentIds: ["ta-mtk-5a"],
  });
  const staffTuCtx = makeCtx(DEFAULT_ROLE_PERMISSIONS.STAFF_TU.permissions);
  const vicePrincipalCtx = makeCtx(
    DEFAULT_ROLE_PERMISSIONS.VICE_PRINCIPAL.permissions
  );
  const principalCtx = makeCtx(DEFAULT_ROLE_PERMISSIONS.PRINCIPAL.permissions);
  const counselorCtx = makeCtx(DEFAULT_ROLE_PERMISSIONS.COUNSELOR.permissions);
  const guardianCtx = makeCtx(DEFAULT_ROLE_PERMISSIONS.GUARDIAN.permissions, {
    guardianId: "g-1",
    linkedStudentIds: ["stu-anak-1"],
  });

  it("Admin memiliki akses penuh ke seluruh fitur", () => {
    expect(hasPermission(adminCtx, PERMISSIONS.SCHOOL_MANAGE)).toBe(true);
    expect(hasPermission(adminCtx, PERMISSIONS.REPORT_PUBLISH)).toBe(true);
    expect(hasPermission(adminCtx, PERMISSIONS.COUNSELING_MANAGE)).toBe(true);
    expect(canWriteTeachingAssignment(adminCtx, "any-assignment")).toBe(true);
    expect(canCompileClassReport(adminCtx, "any-class")).toBe(true);
  });

  it("Guru hanya bisa membaca data induk (read-only), menilai mapelnya, dan mengompilasi rapor kelas perwaliannya", () => {
    expect(hasPermission(teacherCtx, PERMISSIONS.STUDENT_READ)).toBe(true);
    expect(hasPermission(teacherCtx, PERMISSIONS.CLASS_READ)).toBe(true);
    expect(hasPermission(teacherCtx, PERMISSIONS.ATTENDANCE_WRITE_OWN)).toBe(true);
    expect(hasPermission(teacherCtx, PERMISSIONS.ASSESSMENT_WRITE_OWN)).toBe(true);
    expect(hasPermission(teacherCtx, PERMISSIONS.REPORT_COMPILE_OWN)).toBe(true);

    expect(hasPermission(teacherCtx, PERMISSIONS.STUDENT_MANAGE)).toBe(false);
    expect(hasPermission(teacherCtx, PERMISSIONS.STAFF_MANAGE)).toBe(false);
    expect(hasPermission(teacherCtx, PERMISSIONS.CLASS_MANAGE)).toBe(false);
    expect(hasPermission(teacherCtx, PERMISSIONS.USERS_MANAGE)).toBe(false);
    expect(hasPermission(teacherCtx, PERMISSIONS.REPORT_PUBLISH)).toBe(false);

    expect(canWriteTeachingAssignment(teacherCtx, "ta-mtk-5a")).toBe(true);
    expect(canWriteTeachingAssignment(teacherCtx, "ta-ipa-6b")).toBe(false);
    expect(canCompileClassReport(teacherCtx, "cls-5a")).toBe(true);
    expect(canCompileClassReport(teacherCtx, "cls-6b")).toBe(false);
  });

  it("Tata Usaha mengelola data induk siswa, staf, rombel, dan pesan tanpa akses kebijakan kurikulum atau penerbitan rapor", () => {
    expect(hasPermission(staffTuCtx, PERMISSIONS.STUDENT_MANAGE)).toBe(true);
    expect(hasPermission(staffTuCtx, PERMISSIONS.STAFF_MANAGE)).toBe(true);
    expect(hasPermission(staffTuCtx, PERMISSIONS.CLASS_MANAGE)).toBe(true);
    expect(hasPermission(staffTuCtx, PERMISSIONS.MESSAGE_USE)).toBe(true);

    expect(hasPermission(staffTuCtx, PERMISSIONS.SCHOOL_MANAGE)).toBe(false);
    expect(hasPermission(staffTuCtx, PERMISSIONS.USERS_MANAGE)).toBe(false);
    expect(hasPermission(staffTuCtx, PERMISSIONS.REPORT_PUBLISH)).toBe(false);
    expect(hasPermission(staffTuCtx, PERMISSIONS.CURRICULUM_MANAGE)).toBe(false);
  });

  it("Wakasek Kurikulum mengelola kurikulum & rombel tetapi tidak mengubah biodata induk siswa/staf atau akun", () => {
    expect(hasPermission(vicePrincipalCtx, PERMISSIONS.CURRICULUM_MANAGE)).toBe(true);
    expect(hasPermission(vicePrincipalCtx, PERMISSIONS.CLASS_MANAGE)).toBe(true);
    expect(hasPermission(vicePrincipalCtx, PERMISSIONS.STUDENT_READ)).toBe(true);
    expect(hasPermission(vicePrincipalCtx, PERMISSIONS.STAFF_READ)).toBe(true);

    expect(hasPermission(vicePrincipalCtx, PERMISSIONS.STUDENT_MANAGE)).toBe(false);
    expect(hasPermission(vicePrincipalCtx, PERMISSIONS.STAFF_MANAGE)).toBe(false);
    expect(hasPermission(vicePrincipalCtx, PERMISSIONS.USERS_MANAGE)).toBe(false);
  });

  it("Kepala Sekolah memiliki akses monitoring, pengesahan rapor, kelulusan, dan audit log", () => {
    expect(hasPermission(principalCtx, PERMISSIONS.STUDENT_READ)).toBe(true);
    expect(hasPermission(principalCtx, PERMISSIONS.STAFF_READ)).toBe(true);
    expect(hasPermission(principalCtx, PERMISSIONS.CLASS_READ)).toBe(true);
    expect(hasPermission(principalCtx, PERMISSIONS.REPORT_APPROVE)).toBe(true);
    expect(hasPermission(principalCtx, PERMISSIONS.REPORT_PUBLISH)).toBe(true);
    expect(hasPermission(principalCtx, PERMISSIONS.PROMOTION_FINALIZE)).toBe(true);
    expect(hasPermission(principalCtx, PERMISSIONS.AUDIT_READ)).toBe(true);

    expect(hasPermission(principalCtx, PERMISSIONS.STUDENT_MANAGE)).toBe(false);
    expect(hasPermission(principalCtx, PERMISSIONS.STAFF_MANAGE)).toBe(false);
    expect(hasPermission(principalCtx, PERMISSIONS.CLASS_MANAGE)).toBe(false);
    expect(hasPermission(principalCtx, PERMISSIONS.USERS_MANAGE)).toBe(false);
  });

  it("Guru BK mengakses siswa, konseling rahasia, dan perilaku tanpa mengubah data induk atau rombel", () => {
    expect(hasPermission(counselorCtx, PERMISSIONS.STUDENT_READ)).toBe(true);
    expect(hasPermission(counselorCtx, PERMISSIONS.COUNSELING_MANAGE)).toBe(true);
    expect(hasPermission(counselorCtx, PERMISSIONS.BEHAVIOR_WRITE)).toBe(true);

    expect(hasPermission(counselorCtx, PERMISSIONS.STUDENT_MANAGE)).toBe(false);
    expect(hasPermission(counselorCtx, PERMISSIONS.CLASS_MANAGE)).toBe(false);
  });

  it("Orang tua hanya bisa mengakses data anaknya sendiri (mencegah IDOR)", () => {
    expect(canAccessStudent(guardianCtx, "stu-anak-1")).toBe(true);
    expect(canAccessStudent(guardianCtx, "stu-anak-lain")).toBe(false);
    expect(hasPermission(guardianCtx, PERMISSIONS.ASSESSMENT_WRITE_OWN)).toBe(false);
  });

  it("Pembatasan kontekstual absensi, izin kelas, dan bank TP mencegah IDOR lintas kelas/mapel", () => {
    const attendanceMgrCtx = makeCtx([PERMISSIONS.ATTENDANCE_MANAGE]);

    expect(canWriteClassAttendance(teacherCtx, "cls-5a")).toBe(true);
    expect(canWriteClassAttendance(teacherCtx, "cls-6b")).toBe(false);
    expect(canWriteClassAttendance(adminCtx, "cls-6b")).toBe(true);
    expect(canWriteClassAttendance(guardianCtx, "cls-5a")).toBe(false);

    expect(canApproveClassLeave(teacherCtx, "cls-5a")).toBe(true);
    expect(canApproveClassLeave(teacherCtx, "cls-6b")).toBe(false);
    expect(canApproveClassLeave(staffTuCtx, "cls-6b")).toBe(false);
    expect(canApproveClassLeave(attendanceMgrCtx, "cls-6b")).toBe(true);
    expect(canApproveClassLeave(principalCtx, "cls-5a")).toBe(false);

    expect(canManageAssignmentObjectives(teacherCtx, "ta-mtk-5a")).toBe(true);
    expect(canManageAssignmentObjectives(teacherCtx, "ta-ipa-6b")).toBe(false);
    expect(canManageAssignmentObjectives(vicePrincipalCtx, "ta-ipa-6b")).toBe(
      true
    );
    expect(canManageAssignmentObjectives(counselorCtx, "ta-mtk-5a")).toBe(false);
  });

  it("Pembatasan rapor memastikan guru hanya mengakses rapor kelas perwaliannya dan pimpinan tetap bisa memantau sekolah", () => {
    const customTeacherCtx = makeCtx(
      [
        PERMISSIONS.REPORT_READ,
        PERMISSIONS.REPORT_COMPILE_OWN,
        PERMISSIONS.ASSESSMENT_WRITE_OWN,
        PERMISSIONS.CLASS_MANAGE,
        PERMISSIONS.STAFF_READ,
      ],
      { homeroomClassGroupIds: ["cls-5a"] }
    );
    const subjectTeacherOnlyCtx = makeCtx(
      [PERMISSIONS.REPORT_READ, PERMISSIONS.ASSESSMENT_WRITE_OWN],
      { homeroomClassGroupIds: [], teachingAssignmentIds: ["ta-ipa-6b"] }
    );

    expect(canReadAllSchoolReports(adminCtx)).toBe(true);
    expect(canReadAllSchoolReports(principalCtx)).toBe(true);
    expect(canReadAllSchoolReports(vicePrincipalCtx)).toBe(true);
    expect(canReadAllSchoolReports(staffTuCtx)).toBe(true);
    expect(canAccessClassReport(staffTuCtx, "cls-6b")).toBe(true);

    expect(canReadAllSchoolReports(teacherCtx)).toBe(false);
    expect(canAccessClassReport(teacherCtx, "cls-5a")).toBe(true);
    expect(canAccessClassReport(teacherCtx, "cls-6b")).toBe(false);

    expect(canReadAllSchoolReports(customTeacherCtx)).toBe(false);
    expect(canAccessClassReport(customTeacherCtx, "cls-5a")).toBe(true);
    expect(canAccessClassReport(customTeacherCtx, "cls-6b")).toBe(false);

    expect(canReadAllSchoolReports(subjectTeacherOnlyCtx)).toBe(false);
    expect(canAccessClassReport(subjectTeacherOnlyCtx, "cls-5a")).toBe(false);

    expect(canReadAllSchoolReports(counselorCtx)).toBe(false);
    expect(canAccessClassReport(counselorCtx, "cls-5a")).toBe(false);
    expect(canReadAllSchoolReports(guardianCtx)).toBe(false);
    expect(canAccessClassReport(guardianCtx, "cls-5a")).toBe(false);
  });
});
