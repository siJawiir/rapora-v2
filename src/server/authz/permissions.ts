export const PERMISSIONS = {
  // Wildcard penuh khusus SCHOOL_ADMIN (seluruh aksi tetap tercatat di AuditLog)
  ALL: "*",

  // Organisasi & Pengaturan
  SCHOOL_READ: "school:read",
  SCHOOL_MANAGE: "school:manage",
  SETTINGS_MANAGE: "settings:manage",
  AUDIT_READ: "audit:read",
  USERS_MANAGE: "users:manage",
  ROLES_MANAGE: "roles:manage",

  // Kurikulum & Master
  CURRICULUM_READ: "curriculum:read",
  CURRICULUM_MANAGE: "curriculum:manage",
  OBJECTIVES_MANAGE_OWN: "objectives:manage_own",

  // Data Induk
  STUDENT_READ: "student:read",
  STUDENT_READ_OWN: "student:read_own",
  STUDENT_MANAGE: "student:manage",
  STAFF_READ: "staff:read",
  STAFF_MANAGE: "staff:manage",

  // Kelas & Absensi
  CLASS_READ: "class:read",
  CLASS_MANAGE: "class:manage",
  ATTENDANCE_READ: "attendance:read",
  ATTENDANCE_WRITE_OWN: "attendance:write_own",
  ATTENDANCE_MANAGE: "attendance:manage",
  LEAVE_REQUEST_CREATE: "leave:create",
  LEAVE_REQUEST_APPROVE: "leave:approve",

  // Asesmen & Gradebook
  ASSESSMENT_READ: "assessment:read",
  ASSESSMENT_WRITE_OWN: "assessment:write_own",
  ASSESSMENT_MANAGE: "assessment:manage",

  // Jurnal, Kokurikuler, Ekskul, Wellbeing
  OBSERVATION_WRITE: "observation:write",
  COCURRICULAR_MANAGE: "cocurricular:manage",
  EXTRACURRICULAR_MANAGE: "extracurricular:manage",
  HABIT_LOG_WRITE: "habit:write",
  BEHAVIOR_WRITE: "behavior:write",
  COUNSELING_READ: "counseling:read",
  COUNSELING_MANAGE: "counseling:manage",

  // Rapor
  REPORT_READ: "report:read",
  REPORT_READ_OWN: "report:read_own",
  REPORT_COMPILE_OWN: "report:compile_own",
  REPORT_APPROVE: "report:approve",
  REPORT_PUBLISH: "report:publish",
  REPORT_ACKNOWLEDGE: "report:acknowledge",

  // Siklus Akhir Tahun & SPMB
  PROMOTION_PROPOSE: "promotion:propose",
  PROMOTION_FINALIZE: "promotion:finalize",
  GRADUATION_MANAGE: "graduation:manage",
  ADMISSION_MANAGE: "admission:manage",
  ADMISSION_VERIFY: "admission:verify",
  ADMISSION_APPLY: "admission:apply",

  // Komunikasi, Analitik, AI
  ANNOUNCEMENT_MANAGE: "announcement:manage",
  MESSAGE_USE: "message:use",
  ANALYTICS_SCHOOL: "analytics:school",
  ANALYTICS_OWN: "analytics:own",
  AI_USE: "ai:use",
  AI_MANAGE: "ai:manage",
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export const SYSTEM_ROLE_KEYS = {
  FOUNDATION_ADMIN: "FOUNDATION_ADMIN",
  SCHOOL_ADMIN: "SCHOOL_ADMIN",
  PRINCIPAL: "PRINCIPAL",
  VICE_PRINCIPAL: "VICE_PRINCIPAL",
  TEACHER: "TEACHER",
  STAFF_TU: "STAFF_TU",
  COUNSELOR: "COUNSELOR",
  ADMISSION_OFFICER: "ADMISSION_OFFICER",
  GUARDIAN: "GUARDIAN",
  STUDENT: "STUDENT",
} as const;

export type SystemRoleKey =
  (typeof SYSTEM_ROLE_KEYS)[keyof typeof SYSTEM_ROLE_KEYS];

export interface AuthzContext {
  userId: string;
  schoolId: string;
  permissions: readonly string[];
  staffId?: string | null;
  studentId?: string | null;
  guardianId?: string | null;
  linkedStudentIds?: readonly string[];
  homeroomClassGroupIds?: readonly string[];
  teachingAssignmentIds?: readonly string[];
}

export function hasPermission(
  ctx: Pick<AuthzContext, "permissions">,
  required: Permission
): boolean {
  if (ctx.permissions.includes(PERMISSIONS.ALL)) return true;
  return ctx.permissions.includes(required);
}

export function canAccessStudent(
  ctx: AuthzContext,
  targetStudentId: string,
  targetClassGroupId?: string | null
): boolean {
  if (hasPermission(ctx, PERMISSIONS.STUDENT_READ)) return true;
  if (ctx.studentId && ctx.studentId === targetStudentId) return true;
  if (ctx.linkedStudentIds?.includes(targetStudentId)) return true;
  if (
    targetClassGroupId &&
    ctx.homeroomClassGroupIds?.includes(targetClassGroupId)
  ) {
    return true;
  }
  return false;
}

export function canWriteTeachingAssignment(
  ctx: AuthzContext,
  teachingAssignmentId: string
): boolean {
  if (hasPermission(ctx, PERMISSIONS.ASSESSMENT_MANAGE)) return true;
  if (!hasPermission(ctx, PERMISSIONS.ASSESSMENT_WRITE_OWN)) return false;
  return Boolean(ctx.teachingAssignmentIds?.includes(teachingAssignmentId));
}

export function canCompileClassReport(
  ctx: AuthzContext,
  classGroupId: string
): boolean {
  if (hasPermission(ctx, PERMISSIONS.ALL)) return true;
  if (!hasPermission(ctx, PERMISSIONS.REPORT_COMPILE_OWN)) return false;
  return Boolean(ctx.homeroomClassGroupIds?.includes(classGroupId));
}

export function canReadAllSchoolReports(
  ctx: Pick<AuthzContext, "permissions">
): boolean {
  if (hasPermission(ctx, PERMISSIONS.ALL)) return true;
  if (hasPermission(ctx, PERMISSIONS.REPORT_APPROVE)) return true;
  if (hasPermission(ctx, PERMISSIONS.REPORT_PUBLISH)) return true;
  if (
    hasPermission(ctx, PERMISSIONS.REPORT_READ) &&
    !hasPermission(ctx, PERMISSIONS.REPORT_COMPILE_OWN) &&
    !hasPermission(ctx, PERMISSIONS.ASSESSMENT_WRITE_OWN)
  ) {
    return true;
  }
  return false;
}

export function canAccessClassReport(
  ctx: AuthzContext,
  classGroupId: string
): boolean {
  if (canReadAllSchoolReports(ctx)) return true;
  return Boolean(ctx.homeroomClassGroupIds?.includes(classGroupId));
}

export function canWriteClassAttendance(
  ctx: AuthzContext,
  classGroupId: string
): boolean {
  if (hasPermission(ctx, PERMISSIONS.ATTENDANCE_MANAGE)) return true;
  if (!hasPermission(ctx, PERMISSIONS.ATTENDANCE_WRITE_OWN)) return false;
  return Boolean(ctx.homeroomClassGroupIds?.includes(classGroupId));
}

export function canApproveClassLeave(
  ctx: AuthzContext,
  classGroupId: string
): boolean {
  if (hasPermission(ctx, PERMISSIONS.ATTENDANCE_MANAGE)) return true;
  if (!hasPermission(ctx, PERMISSIONS.LEAVE_REQUEST_APPROVE)) return false;
  return (
    Boolean(ctx.homeroomClassGroupIds?.includes(classGroupId)) ||
    hasPermission(ctx, PERMISSIONS.CLASS_MANAGE)
  );
}

export function canManageAssignmentObjectives(
  ctx: AuthzContext,
  teachingAssignmentId: string
): boolean {
  if (hasPermission(ctx, PERMISSIONS.CURRICULUM_MANAGE)) return true;
  if (!hasPermission(ctx, PERMISSIONS.OBJECTIVES_MANAGE_OWN)) return false;
  return Boolean(ctx.teachingAssignmentIds?.includes(teachingAssignmentId));
}
