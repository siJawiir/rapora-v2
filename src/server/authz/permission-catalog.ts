import { PERMISSIONS, type Permission } from "@/server/authz/permissions";

export interface PermissionCatalogItem {
  key: Permission;
  label: string;
  description: string;
  implies?: readonly Permission[];
}

export interface PermissionCatalogGroup {
  id: string;
  title: string;
  description: string;
  items: readonly PermissionCatalogItem[];
}

export const LOCKED_ADMIN_ROLE_KEYS = new Set<string>([
  "SCHOOL_ADMIN",
  "FOUNDATION_ADMIN",
]);

export const PERMISSION_CATALOG: readonly PermissionCatalogGroup[] = [
  {
    id: "organization",
    title: "Organisasi, Pengaturan & Audit",
    description: "Profil sekolah, konfigurasi sistem, akun, peran, dan audit log.",
    items: [
      { key: PERMISSIONS.SCHOOL_READ, label: "Lihat Profil Sekolah", description: "Melihat identitas sekolah & periode aktif." },
      { key: PERMISSIONS.SCHOOL_MANAGE, label: "Kelola Sekolah & Periode", description: "Mengubah profil sekolah dan tahun ajaran.", implies: [PERMISSIONS.SCHOOL_READ] },
      { key: PERMISSIONS.SETTINGS_MANAGE, label: "Kelola Pengaturan Sistem", description: "Mengatur konfigurasi umum & gaya AI sekolah.", implies: [PERMISSIONS.SCHOOL_READ] },
      { key: PERMISSIONS.USERS_MANAGE, label: "Kelola Pengguna & Undangan", description: "Mengundang akun serta mengubah peran anggota." },
      { key: PERMISSIONS.ROLES_MANAGE, label: "Kelola Peran & Hak Akses", description: "Membuat peran khusus dan mengatur matriks izin." },
      { key: PERMISSIONS.AUDIT_READ, label: "Lihat Audit Log", description: "Memantau riwayat perubahan data penting." },
    ],
  },
  {
    id: "curriculum",
    title: "Kurikulum & Bank TP / KD",
    description: "Master mata pelajaran, KKTP/KKM, dan Tujuan Pembelajaran.",
    items: [
      { key: PERMISSIONS.CURRICULUM_READ, label: "Lihat Kurikulum", description: "Melihat daftar mapel, KKTP, dan bank TP/KD." },
      { key: PERMISSIONS.CURRICULUM_MANAGE, label: "Kelola Master Kurikulum", description: "Mengubah mapel, KKTP, dan bank TP/KD sekolah.", implies: [PERMISSIONS.CURRICULUM_READ] },
      { key: PERMISSIONS.OBJECTIVES_MANAGE_OWN, label: "Kelola TP/KD Penugasan Sendiri", description: "Menambah TP/KD pada mapel yang diampu.", implies: [PERMISSIONS.CURRICULUM_READ] },
    ],
  },
  {
    id: "master_data",
    title: "Data Induk Siswa & Staf",
    description: "Biodata peserta didik, wali murid, serta data guru dan staf.",
    items: [
      { key: PERMISSIONS.STUDENT_READ, label: "Lihat Data Semua Siswa", description: "Melihat daftar, biodata, dan kontak wali murid." },
      { key: PERMISSIONS.STUDENT_READ_OWN, label: "Lihat Profil Pribadi / Anak", description: "Khusus portal siswa atau orang tua." },
      { key: PERMISSIONS.STUDENT_MANAGE, label: "Tambah & Edit Data Siswa", description: "Mengubah biodata siswa, NIS/NISN/NIK, dan wali.", implies: [PERMISSIONS.STUDENT_READ] },
      { key: PERMISSIONS.STAFF_READ, label: "Lihat Direktori Guru & Staf", description: "Melihat daftar pendidik dan tenaga kependidikan." },
      { key: PERMISSIONS.STAFF_MANAGE, label: "Tambah & Edit Guru / Staf", description: "Mengelola biodata & status keaktifan staf.", implies: [PERMISSIONS.STAFF_READ] },
    ],
  },
  {
    id: "classes_attendance",
    title: "Rombel, Absensi & Izin",
    description: "Penempatan rombel, pembagian tugas mengajar, dan presensi.",
    items: [
      { key: PERMISSIONS.CLASS_READ, label: "Lihat Rombel & Penugasan", description: "Melihat daftar kelas, anggota, dan guru mapel." },
      { key: PERMISSIONS.CLASS_MANAGE, label: "Kelola Rombel & Penugasan", description: "Membuat rombel, mutasi anggota, dan SK mengajar.", implies: [PERMISSIONS.CLASS_READ] },
      { key: PERMISSIONS.ATTENDANCE_READ, label: "Lihat Rekap Absensi", description: "Memantau kehadiran siswa." },
      { key: PERMISSIONS.ATTENDANCE_WRITE_OWN, label: "Input Absensi Kelas Sendiri", description: "Mencatat kehadiran kelas yang diajar/diampu.", implies: [PERMISSIONS.ATTENDANCE_READ] },
      { key: PERMISSIONS.ATTENDANCE_MANAGE, label: "Kelola Semua Absensi", description: "Mengedit absensi lintas seluruh kelas.", implies: [PERMISSIONS.ATTENDANCE_READ] },
      { key: PERMISSIONS.LEAVE_REQUEST_CREATE, label: "Ajukan Izin Siswa", description: "Mengajukan izin/sakit dari portal orang tua." },
      { key: PERMISSIONS.LEAVE_REQUEST_APPROVE, label: "Setujui Pengajuan Izin", description: "Memproses persetujuan izin siswa.", implies: [PERMISSIONS.ATTENDANCE_READ] },
    ],
  },
  {
    id: "assessment_wellbeing",
    title: "Asesmen, Jurnal & Konseling",
    description: "Penilaian formatif/sumatif, kokurikuler, kebiasaan, dan BK.",
    items: [
      { key: PERMISSIONS.ASSESSMENT_READ, label: "Lihat Nilai & Asesmen", description: "Melihat gradebook dan progres pengisian nilai." },
      { key: PERMISSIONS.ASSESSMENT_WRITE_OWN, label: "Input Nilai Mapel Sendiri", description: "Mengisi asesmen sesuai penugasan mengajar.", implies: [PERMISSIONS.ASSESSMENT_READ] },
      { key: PERMISSIONS.ASSESSMENT_MANAGE, label: "Kelola Nilai Semua Mapel", description: "Mengoreksi asesmen lintas guru.", implies: [PERMISSIONS.ASSESSMENT_READ] },
      { key: PERMISSIONS.OBSERVATION_WRITE, label: "Tulis Jurnal Observasi", description: "Mencatat observasi perkembangan siswa." },
      { key: PERMISSIONS.COCURRICULAR_MANAGE, label: "Kelola Kokurikuler / P5", description: "Mengatur projek dan asesmen kokurikuler." },
      { key: PERMISSIONS.EXTRACURRICULAR_MANAGE, label: "Kelola Ekstrakurikuler", description: "Mengelola kegiatan dan nilai ekskul." },
      { key: PERMISSIONS.HABIT_LOG_WRITE, label: "Isi Jurnal 7 Kebiasaan", description: "Mencatat jurnal kebiasaan anak (portal)." },
      { key: PERMISSIONS.BEHAVIOR_WRITE, label: "Catat Perilaku & Prestasi", description: "Mencatat poin sikap dan prestasi siswa." },
      { key: PERMISSIONS.COUNSELING_READ, label: "Lihat Catatan Konseling", description: "Membaca ringkasan layanan BK siswa." },
      { key: PERMISSIONS.COUNSELING_MANAGE, label: "Kelola Konseling Rahasia", description: "Menulis dan mengelola sesi konseling BK.", implies: [PERMISSIONS.COUNSELING_READ] },
    ],
  },
  {
    id: "reports_lifecycle",
    title: "Rapor, Kenaikan & Kelulusan",
    description: "Kompilasi rapor, persetujuan kepala sekolah, dan akhir tahun.",
    items: [
      { key: PERMISSIONS.REPORT_READ, label: "Lihat Rapor Sekolah", description: "Melihat ledger dan pratinjau rapor siswa." },
      { key: PERMISSIONS.REPORT_READ_OWN, label: "Lihat Rapor Pribadi / Anak", description: "Akses rapor resmi untuk orang tua & siswa." },
      { key: PERMISSIONS.REPORT_COMPILE_OWN, label: "Kompilasi Rapor Kelas Perwalian", description: "Menyusun narasi & rapor kelas wali.", implies: [PERMISSIONS.REPORT_READ] },
      { key: PERMISSIONS.REPORT_APPROVE, label: "Setujui Rapor", description: "Memvalidasi kesiapan rapor sebelum terbit.", implies: [PERMISSIONS.REPORT_READ] },
      { key: PERMISSIONS.REPORT_PUBLISH, label: "Terbitkan Rapor Resmi", description: "Menerbitkan rapor beserta QR verifikasi.", implies: [PERMISSIONS.REPORT_READ] },
      { key: PERMISSIONS.REPORT_ACKNOWLEDGE, label: "Konfirmasi Terima Rapor", description: "Menandai rapor telah dibaca wali murid." },
      { key: PERMISSIONS.PROMOTION_PROPOSE, label: "Usulkan Kenaikan Kelas", description: "Mengajukan rekomendasi kenaikan dari wali kelas." },
      { key: PERMISSIONS.PROMOTION_FINALIZE, label: "Finalisasi Kenaikan Kelas", description: "Menetapkan status naik/tinggal kelas." },
      { key: PERMISSIONS.GRADUATION_MANAGE, label: "Kelola Kelulusan", description: "Menetapkan kelulusan dan arsip alumni." },
    ],
  },
  {
    id: "admissions_comms",
    title: "SPMB, Komunikasi, Analitik & AI",
    description: "Penerimaan siswa baru, pengumuman, pesan, dan fitur AI.",
    items: [
      { key: PERMISSIONS.ADMISSION_MANAGE, label: "Kelola Gelombang & Seleksi SPMB", description: "Mengatur pendaftaran dan penerimaan siswa baru.", implies: [PERMISSIONS.ADMISSION_VERIFY] },
      { key: PERMISSIONS.ADMISSION_VERIFY, label: "Verifikasi Berkas SPMB", description: "Memeriksa kelengkapan berkas calon siswa." },
      { key: PERMISSIONS.ADMISSION_APPLY, label: "Daftar SPMB", description: "Mengajukan formulir pendaftaran siswa baru." },
      { key: PERMISSIONS.ANNOUNCEMENT_MANAGE, label: "Kelola Pengumuman", description: "Membuat dan menyiarkan pengumuman sekolah." },
      { key: PERMISSIONS.MESSAGE_USE, label: "Gunakan Pesan", description: "Berkirim pesan antara guru, staf, dan wali." },
      { key: PERMISSIONS.ANALYTICS_SCHOOL, label: "Analitik Lintas Sekolah", description: "Melihat statistik & tren seluruh sekolah." },
      { key: PERMISSIONS.ANALYTICS_OWN, label: "Analitik Kelas / Pribadi", description: "Melihat grafik capaian kelas atau anak sendiri." },
      { key: PERMISSIONS.AI_USE, label: "Gunakan Asisten AI", description: "Membuat draf deskripsi rapor & ringkasan AI." },
      { key: PERMISSIONS.AI_MANAGE, label: "Kelola Pengaturan & Kuota AI", description: "Mengatur kebijakan & pemakaian AI sekolah.", implies: [PERMISSIONS.AI_USE] },
    ],
  },
];

export const ALL_ASSIGNABLE_PERMISSIONS: readonly Permission[] =
  PERMISSION_CATALOG.flatMap((group) => group.items.map((item) => item.key));
