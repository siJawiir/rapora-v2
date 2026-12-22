import {
  BookOpen,
  CalendarRange,
  History,
  School,
  Shield,
  Sparkles,
  Users,
  type LucideIcon,
} from "lucide-react";
import { hasAnyPermission } from "@/config/navigation-helpers";
import { PERMISSIONS, type Permission } from "@/server/authz/permissions";

export interface SettingsNavItem {
  href: string;
  icon: LucideIcon;
  title: string;
  description: string;
  requiredPermissions: readonly Permission[];
}

export const SETTINGS_HUB_PERMISSIONS: readonly Permission[] = [
  PERMISSIONS.SCHOOL_MANAGE,
  PERMISSIONS.SETTINGS_MANAGE,
  PERMISSIONS.CURRICULUM_MANAGE,
  PERMISSIONS.USERS_MANAGE,
  PERMISSIONS.ROLES_MANAGE,
  PERMISSIONS.AUDIT_READ,
  PERMISSIONS.AI_MANAGE,
];

export const SETTINGS_NAV_ITEMS: SettingsNavItem[] = [
  {
    href: "/app/settings/school",
    icon: School,
    title: "Profil Sekolah & Gaya AI",
    description:
      "Identitas sekolah, NPSN, kepala sekolah penanda tangan rapor, dan nada bahasa AI.",
    requiredPermissions: [
      PERMISSIONS.SCHOOL_MANAGE,
      PERMISSIONS.SETTINGS_MANAGE,
    ],
  },
  {
    href: "/app/settings/academic-years",
    icon: CalendarRange,
    title: "Tahun Ajaran & Semester",
    description:
      "Tahun ajaran aktif, pilihan Kurikulum Nasional atau K-13, serta aktivasi semester.",
    requiredPermissions: [
      PERMISSIONS.SCHOOL_MANAGE,
      PERMISSIONS.SETTINGS_MANAGE,
      PERMISSIONS.CURRICULUM_MANAGE,
    ],
  },
  {
    href: "/app/settings/curriculum",
    icon: BookOpen,
    title: "Master Mapel, Kebijakan Nilai & TP/KD",
    description:
      "Master mata pelajaran, KKTP/KKM, serta bank Tujuan Pembelajaran dan KD.",
    requiredPermissions: [PERMISSIONS.CURRICULUM_MANAGE],
  },
  {
    href: "/app/settings/users",
    icon: Users,
    title: "Pengguna & Undangan Akun",
    description:
      "Daftar anggota, link undangan guru/orang tua/siswa, dan aktivasi akun.",
    requiredPermissions: [PERMISSIONS.USERS_MANAGE],
  },
  {
    href: "/app/settings/roles",
    icon: Shield,
    title: "Peran & Hak Akses",
    description:
      "Atur matriks izin tiap peran, buat peran khusus sekolah, dan kelola akses modul.",
    requiredPermissions: [PERMISSIONS.ROLES_MANAGE],
  },
  {
    href: "/app/settings/audit",
    icon: History,
    title: "Audit Log Aktivitas",
    description: "Jejak perubahan data penting beserta pelaku dan waktunya.",
    requiredPermissions: [PERMISSIONS.AUDIT_READ],
  },
  {
    href: "/app/settings/ai",
    icon: Sparkles,
    title: "Pengaturan & Kuota AI",
    description:
      "Atur nada bahasa narasi AI, batas kuota bulanan, serta pantau token & latensi AI.",
    requiredPermissions: [
      PERMISSIONS.AI_MANAGE,
      PERMISSIONS.SETTINGS_MANAGE,
      PERMISSIONS.SCHOOL_MANAGE,
    ],
  },
];

export function filterSettingsNav(
  userPermissions: readonly string[]
): SettingsNavItem[] {
  return SETTINGS_NAV_ITEMS.filter((item) =>
    hasAnyPermission(userPermissions, item.requiredPermissions)
  );
}
