import {
  PERMISSIONS,
  SYSTEM_ROLE_KEYS,
  type Permission,
  type SystemRoleKey,
} from "@/server/authz/permissions";

export const DEFAULT_ROLE_PERMISSIONS: Record<
  SystemRoleKey,
  { name: string; description: string; permissions: Permission[] }
> = {
  FOUNDATION_ADMIN: {
    name: "Admin Yayasan",
    description:
      "Akses monitoring dan administrasi lintas unit sekolah dalam yayasan.",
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
    description:
      "Monitoring sekolah, persetujuan & penerbitan rapor, finalisasi kenaikan dan kelulusan.",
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
    description:
      "Pengelolaan struktur kurikulum, TP/KD, kebijakan penilaian, jadwal rapor, dan analitik.",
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
    description:
      "Asesmen, gradebook, absensi, jurnal observasi, kompilasi rapor kelas perwalian, dan komunikasi.",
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
    description:
      "Administrasi data siswa, guru, rombel, mutasi, komunikasi, dan cetak dokumen.",
    permissions: [
      PERMISSIONS.SCHOOL_READ,
      PERMISSIONS.STUDENT_READ,
      PERMISSIONS.STUDENT_MANAGE,
      PERMISSIONS.STAFF_READ,
      PERMISSIONS.STAFF_MANAGE,
      PERMISSIONS.CLASS_READ,
      PERMISSIONS.CLASS_MANAGE,
      PERMISSIONS.ATTENDANCE_READ,
      PERMISSIONS.REPORT_READ,
      PERMISSIONS.ANNOUNCEMENT_MANAGE,
      PERMISSIONS.MESSAGE_USE,
    ],
  },
  COUNSELOR: {
    name: "Guru BK",
    description:
      "Catatan konseling rahasia, pemantauan perilaku, dan early warning siswa berisiko.",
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
    description:
      "Verifikasi berkas pendaftaran siswa baru, seleksi, dan daftar ulang.",
    permissions: [
      PERMISSIONS.SCHOOL_READ,
      PERMISSIONS.ADMISSION_MANAGE,
      PERMISSIONS.ADMISSION_VERIFY,
      PERMISSIONS.AI_USE,
    ],
  },
  GUARDIAN: {
    name: "Orang Tua / Wali Murid",
    description:
      "Memantau perkembangan anak, melihat & menanggapi rapor, mengajukan izin, dan pesan guru.",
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
    description:
      "Melihat nilai, capaian TP/KD, rapor pribadi, mengisi jurnal 7 kebiasaan, dan portofolio.",
    permissions: [
      PERMISSIONS.STUDENT_READ_OWN,
      PERMISSIONS.REPORT_READ_OWN,
      PERMISSIONS.HABIT_LOG_WRITE,
      PERMISSIONS.ANALYTICS_OWN,
    ],
  },
};

export { SYSTEM_ROLE_KEYS };
