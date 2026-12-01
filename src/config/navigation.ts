import {
  BarChart3,
  BookOpenCheck,
  CalendarCheck2,
  ClipboardList,
  FileCheck2,
  GraduationCap,
  Home,
  MessageCircle,
  MessageSquare,
  School,
  Settings,
  Sparkles,
  UserCheck,
  UserPlus,
  Users,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export interface NavGroup {
  id: string;
  label: string;
  items: NavItem[];
}

export const STAFF_NAV_GROUPS: NavGroup[] = [
  {
    id: "main",
    label: "Utama",
    items: [
      { label: "Beranda", href: "/app", icon: Home },
      { label: "Wizard Setup", href: "/app/setup", icon: Sparkles },
    ],
  },
  {
    id: "master",
    label: "Data Induk & Harian",
    items: [
      { label: "Siswa", href: "/app/students", icon: Users },
      { label: "Guru & Staf", href: "/app/staff", icon: UserCheck },
      { label: "Rombel & Penugasan", href: "/app/classes", icon: School },
      { label: "Kelas Saya", href: "/app/teaching", icon: BookOpenCheck },
      { label: "Absensi Harian", href: "/app/attendance", icon: CalendarCheck2 },
    ],
  },
  {
    id: "assessment",
    label: "Penilaian & Rapor",
    items: [
      {
        label: "Asesmen & Gradebook",
        href: "/app/assessments",
        icon: ClipboardList,
      },
      { label: "Rapor Digital", href: "/app/report-cards", icon: FileCheck2 },
    ],
  },
  {
    id: "lifecycle",
    label: "Siklus Siswa",
    items: [
      {
        label: "Kenaikan & Kelulusan",
        href: "/app/graduation",
        icon: GraduationCap,
      },
      { label: "SPMB (Siswa Baru)", href: "/app/admissions", icon: UserPlus },
    ],
  },
  {
    id: "system",
    label: "Monitoring & Sistem",
    items: [
      { label: "Analitik & AI", href: "/app/analytics", icon: BarChart3 },
      { label: "Komunikasi", href: "/app/messages", icon: MessageSquare },
      { label: "Pengaturan", href: "/app/settings", icon: Settings },
    ],
  },
];

export const STAFF_MOBILE_BOTTOM_NAV: NavItem[] = [
  { label: "Beranda", href: "/app", icon: Home },
  { label: "Rombel", href: "/app/classes", icon: School },
  { label: "Siswa", href: "/app/students", icon: Users },
  { label: "Rapor", href: "/app/report-cards", icon: FileCheck2 },
  { label: "Pengaturan", href: "/app/settings", icon: Settings },
];

export const PORTAL_MOBILE_NAV: NavItem[] = [
  { label: "Beranda", href: "/portal", icon: Home },
  { label: "Rapor", href: "/portal/report-cards", icon: FileCheck2 },
  { label: "Kehadiran", href: "/portal/attendance", icon: CalendarCheck2 },
  { label: "Kebiasaan", href: "/portal/habits", icon: Sparkles },
  { label: "Pesan", href: "/portal/messages", icon: MessageCircle },
];

export function isNavItemActive(pathname: string, href: string): boolean {
  if (href === "/app" || href === "/portal") {
    return pathname === href;
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}
