export const PERMISSIONS = {
  // Wildcard penuh khusus SCHOOL_ADMIN (seluruh aksi tetap tercatat di AuditLog)
  ALL: "*",

  // Organisasi & Pengaturan
  SCHOOL_READ: "school:read",
  SCHOOL_MANAGE: "school:manage",
  SETTINGS_MANAGE: "settings:manage",
  AUDIT_READ: "audit:read",
  USERS_MANAGE: "users:manage",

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

export const DEFAULT_ROLE_PERMISSIONS: Record<
  SystemRoleKey,
  { name: string; description: string; permissions: Permission[] }
> = {
  FOUNDATION_ADMIN: {
    name: "Admin Yayasan",
    description: "Akses monitoring dan administrasi lintas unit sekolah dalam yayasan.",
    permissions: [PERMISSIONS.ALL],
  },
  SCHOOL_ADMIN: {
    name: "Admin / Operator Sekolah",
    description:
      "Akses penuh ke seluruh modul sekolah (seluruh aksi tercatat otomatis di Audit Log).",
    permissions: [PERMISSIONS.ALL],
  },
  PRINCIPAL: {
    name: "Kepala Sekolah",
    description: "Monitoring sekolah, persetujuan & penerbitan rapor, finalisasi kenaikan dan kelulusan.",
    permissions: [
      PERMISSIONS.SCHOOL_READ,
      PERMISSIONS.CURRICULUM_READ,
      PERMISSIONS.STUDENT_READ,
      PERMISSIONS.STAFF_READ,
      PERMISSIONS.CLASS_READ,
      PERMISSIONS.ATTENDANCE_READ,
      PERMISSIONS.ASSESSMENT_READ,
      PERMISSIONS.COUNSELING_READ,
      PERMISSIONS.REPORT_READ,
      PERMISSIONS.REPORT_APPROVE,
      PERMISSIONS.REPORT_PUBLISH,
      PERMISSIONS.PROMOTION_FINALIZE,
      PERMISSIONS.GRADUATION_MANAGE,
      PERMISSIONS.ANNOUNCEMENT_MANAGE,
      PERMISSIONS.MESSAGE_USE,
      PERMISSIONS.ANALYTICS_SCHOOL,
      PERMISSIONS.AI_USE,
      PERMISSIONS.AUDIT_READ,
    ],
  },
  VICE_PRINCIPAL: {
    name: "Wakasek Kurikulum",
    description: "Pengelolaan struktur kurikulum, TP/KD, kebijakan penilaian, jadwal rapor, dan analitik.",
    permissions: [
      PERMISSIONS.SCHOOL_READ,
      PERMISSIONS.CURRICULUM_READ,
      PERMISSIONS.CURRICULUM_MANAGE,
      PERMISSIONS.STUDENT_READ,
      PERMISSIONS.STAFF_READ,
      PERMISSIONS.CLASS_READ,
      PERMISSIONS.CLASS_MANAGE,
      PERMISSIONS.ATTENDANCE_READ,
      PERMISSIONS.ASSESSMENT_READ,
      PERMISSIONS.COCURRICULAR_MANAGE,
      PERMISSIONS.EXTRACURRICULAR_MANAGE,
      PERMISSIONS.REPORT_READ,
      PERMISSIONS.REPORT_APPROVE,
      PERMISSIONS.PROMOTION_PROPOSE,
      PERMISSIONS.GRADUATION_MANAGE,
      PERMISSIONS.ANNOUNCEMENT_MANAGE,
      PERMISSIONS.MESSAGE_USE,
      PERMISSIONS.ANALYTICS_SCHOOL,
      PERMISSIONS.AI_USE,
    ],
  },
  TEACHER: {
    name: "Guru / Wali Kelas",
    description: "Asesmen, gradebook, absensi, jurnal observasi, kompilasi rapor kelas perwalian, dan komunikasi.",
    permissions: [
      PERMISSIONS.SCHOOL_READ,
      PERMISSIONS.CURRICULUM_READ,
      PERMISSIONS.OBJECTIVES_MANAGE_OWN,
      PERMISSIONS.STUDENT_READ,
      PERMISSIONS.CLASS_READ,
      PERMISSIONS.ATTENDANCE_READ,
      PERMISSIONS.ATTENDANCE_WRITE_OWN,
      PERMISSIONS.LEAVE_REQUEST_APPROVE,
      PERMISSIONS.ASSESSMENT_READ,
      PERMISSIONS.ASSESSMENT_WRITE_OWN,
      PERMISSIONS.OBSERVATION_WRITE,
      PERMISSIONS.BEHAVIOR_WRITE,
      PERMISSIONS.REPORT_READ,
      PERMISSIONS.REPORT_COMPILE_OWN,
      PERMISSIONS.PROMOTION_PROPOSE,
      PERMISSIONS.MESSAGE_USE,
      PERMISSIONS.ANALYTICS_OWN,
      PERMISSIONS.AI_USE,
    ],
  },
  STAFF_TU: {
    name: "Tata Usaha (TU)",
    description: "Administrasi data siswa, guru, rombel, mutasi, dan cetak dokumen.",
    permissions: [
      PERMISSIONS.SCHOOL_READ,
      PERMISSIONS.STUDENT_READ,
      PERMISSIONS.STUDENT_MANAGE,
      PERMISSIONS.STAFF_READ,
      PERMISSIONS.CLASS_READ,
      PERMISSIONS.CLASS_MANAGE,
      PERMISSIONS.ATTENDANCE_READ,
      PERMISSIONS.REPORT_READ,
      PERMISSIONS.ANNOUNCEMENT_MANAGE,
    ],
  },
  COUNSELOR: {
    name: "Guru BK",
    description: "Catatan konseling rahasia, pemantauan perilaku, dan early warning siswa berisiko.",
    permissions: [
      PERMISSIONS.SCHOOL_READ,
      PERMISSIONS.STUDENT_READ,
      PERMISSIONS.ATTENDANCE_READ,
      PERMISSIONS.BEHAVIOR_WRITE,
      PERMISSIONS.COUNSELING_READ,
      PERMISSIONS.COUNSELING_MANAGE,
      PERMISSIONS.MESSAGE_USE,
      PERMISSIONS.ANALYTICS_OWN,
      PERMISSIONS.AI_USE,
    ],
  },
  ADMISSION_OFFICER: {
    name: "Panitia SPMB",
    description: "Verifikasi berkas pendaftaran siswa baru, seleksi, dan daftar ulang.",
    permissions: [
      PERMISSIONS.SCHOOL_READ,
      PERMISSIONS.ADMISSION_MANAGE,
      PERMISSIONS.ADMISSION_VERIFY,
      PERMISSIONS.AI_USE,
    ],
  },
  GUARDIAN: {
    name: "Orang Tua / Wali Murid",
    description: "Memantau perkembangan anak, melihat & menanggapi rapor, mengajukan izin, dan pesan guru.",
    permissions: [
      PERMISSIONS.STUDENT_READ_OWN,
      PERMISSIONS.REPORT_READ_OWN,
      PERMISSIONS.REPORT_ACKNOWLEDGE,
      PERMISSIONS.LEAVE_REQUEST_CREATE,
      PERMISSIONS.HABIT_LOG_WRITE,
      PERMISSIONS.MESSAGE_USE,
      PERMISSIONS.ANALYTICS_OWN,
      PERMISSIONS.ADMISSION_APPLY,
      PERMISSIONS.AI_USE,
    ],
  },
  STUDENT: {
    name: "Siswa",
    description: "Melihat nilai, capaian TP/KD, rapor pribadi, mengisi jurnal 7 kebiasaan, dan portofolio.",
    permissions: [
      PERMISSIONS.STUDENT_READ_OWN,
      PERMISSIONS.REPORT_READ_OWN,
      PERMISSIONS.HABIT_LOG_WRITE,
      PERMISSIONS.ANALYTICS_OWN,
    ],
  },
};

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
