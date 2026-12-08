import {
  BarChart3,
  BookOpenCheck,
  CalendarCheck2,
  ClipboardList,
  FileCheck2,
  GraduationCap,
  Home,
  MessageSquare,
  School,
  Settings,
  Sparkles,
  UserCheck,
  UserPlus,
  Users,
} from "lucide-react";
import {
  PORTAL_MOBILE_NAV,
  TEACHER_MOBILE_BOTTOM_NAV,
  TEACHER_NAV_GROUPS,
  filterPortalNav,
  hasAnyPermission,
  isNavItemActive,
  isPureTeacherPermissions,
  type NavGroup,
  type NavItem,
} from "@/config/navigation-helpers";
import {
  SETTINGS_HUB_PERMISSIONS,
  SETTINGS_NAV_ITEMS,
  filterSettingsNav,
  type SettingsNavItem,
} from "@/config/settings-navigation";
import { PERMISSIONS } from "@/server/authz/permissions";

export {
  PORTAL_MOBILE_NAV,
  SETTINGS_HUB_PERMISSIONS,
  SETTINGS_NAV_ITEMS,
  filterPortalNav,
  filterSettingsNav,
  hasAnyPermission,
  isNavItemActive,
  isPureTeacherPermissions,
  type NavGroup,
  type NavItem,
  type SettingsNavItem,
};

export const STAFF_NAV_GROUPS: NavGroup[] = [
  {
    id: "main",
    label: "Utama",
    items: [
      { label: "Beranda", href: "/app", icon: Home },
      {
        label: "Wizard Setup",
        href: "/app/setup",
        icon: Sparkles,
        requiredPermissions: [
          PERMISSIONS.SCHOOL_MANAGE,
          PERMISSIONS.SETTINGS_MANAGE,
        ],
      },
    ],
  },
  {
    id: "master",
    label: "Data Induk & Harian",
    items: [
      {
        label: "Siswa",
        href: "/app/students",
        icon: Users,
        requiredPermissions: [
          PERMISSIONS.STUDENT_READ,
          PERMISSIONS.STUDENT_MANAGE,
        ],
      },
      {
        label: "Guru & Staf",
        href: "/app/staff",
        icon: UserCheck,
        requiredPermissions: [
          PERMISSIONS.STAFF_READ,
          PERMISSIONS.STAFF_MANAGE,
        ],
      },
      {
        label: "Rombel & Penugasan",
        href: "/app/classes",
        icon: School,
        requiredPermissions: [
          PERMISSIONS.CLASS_READ,
          PERMISSIONS.CLASS_MANAGE,
        ],
      },
      {
        label: "Kelas Saya",
        href: "/app/teaching",
        icon: BookOpenCheck,
        requiredPermissions: [
          PERMISSIONS.ASSESSMENT_WRITE_OWN,
          PERMISSIONS.REPORT_COMPILE_OWN,
        ],
      },
      {
        label: "Absensi Harian",
        href: "/app/attendance",
        icon: CalendarCheck2,
        requiredPermissions: [
          PERMISSIONS.ATTENDANCE_READ,
          PERMISSIONS.ATTENDANCE_WRITE_OWN,
          PERMISSIONS.ATTENDANCE_MANAGE,
        ],
      },
    ],
  },
  {
    id: "assessment",
    label: "Penilaian & Rapor",
    items: [
      {
        label: "Penilaian",
        href: "/app/assessments",
        icon: ClipboardList,
        requiredPermissions: [
          PERMISSIONS.ASSESSMENT_READ,
          PERMISSIONS.ASSESSMENT_WRITE_OWN,
          PERMISSIONS.ASSESSMENT_MANAGE,
        ],
      },
      {
        label: "Rapor Digital",
        href: "/app/report-cards",
        icon: FileCheck2,
        requiredPermissions: [
          PERMISSIONS.REPORT_READ,
          PERMISSIONS.REPORT_COMPILE_OWN,
          PERMISSIONS.REPORT_APPROVE,
          PERMISSIONS.REPORT_PUBLISH,
        ],
      },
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
        requiredPermissions: [
          PERMISSIONS.PROMOTION_PROPOSE,
          PERMISSIONS.PROMOTION_FINALIZE,
          PERMISSIONS.GRADUATION_MANAGE,
        ],
      },
      {
        label: "SPMB (Siswa Baru)",
        href: "/app/admissions",
        icon: UserPlus,
        requiredPermissions: [
          PERMISSIONS.ADMISSION_MANAGE,
          PERMISSIONS.ADMISSION_VERIFY,
        ],
      },
    ],
  },
  {
    id: "system",
    label: "Monitoring & Sistem",
    items: [
      {
        label: "Analitik & AI",
        href: "/app/analytics",
        icon: BarChart3,
        requiredPermissions: [
          PERMISSIONS.ANALYTICS_SCHOOL,
          PERMISSIONS.ANALYTICS_OWN,
        ],
      },
      {
        label: "Komunikasi",
        href: "/app/messages",
        icon: MessageSquare,
        requiredPermissions: [
          PERMISSIONS.ANNOUNCEMENT_MANAGE,
          PERMISSIONS.MESSAGE_USE,
        ],
      },
      {
        label: "Pengaturan",
        href: "/app/settings",
        icon: Settings,
        requiredPermissions: SETTINGS_HUB_PERMISSIONS,
      },
    ],
  },
];

export const STAFF_MOBILE_BOTTOM_NAV: NavItem[] = [
  { label: "Beranda", href: "/app", icon: Home },
  { label: "Rombel", href: "/app/classes", icon: School, requiredPermissions: [PERMISSIONS.CLASS_READ, PERMISSIONS.CLASS_MANAGE] },
  { label: "Siswa", href: "/app/students", icon: Users, requiredPermissions: [PERMISSIONS.STUDENT_READ, PERMISSIONS.STUDENT_MANAGE] },
  { label: "Rapor", href: "/app/report-cards", icon: FileCheck2, requiredPermissions: [PERMISSIONS.REPORT_READ, PERMISSIONS.REPORT_COMPILE_OWN, PERMISSIONS.REPORT_APPROVE, PERMISSIONS.REPORT_PUBLISH] },
  { label: "Pengaturan", href: "/app/settings", icon: Settings, requiredPermissions: SETTINGS_HUB_PERMISSIONS },
];

export function filterNavGroups(userPermissions: readonly string[]): NavGroup[] {
  if (isPureTeacherPermissions(userPermissions)) return TEACHER_NAV_GROUPS;
  return STAFF_NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => hasAnyPermission(userPermissions, item.requiredPermissions)),
  })).filter((group) => group.items.length > 0);
}

export function filterBottomNav(userPermissions: readonly string[]): NavItem[] {
  if (isPureTeacherPermissions(userPermissions)) return TEACHER_MOBILE_BOTTOM_NAV;
  const filtered = STAFF_MOBILE_BOTTOM_NAV.filter((item) => hasAnyPermission(userPermissions, item.requiredPermissions));
  return filtered.length > 0 ? filtered : STAFF_MOBILE_BOTTOM_NAV.slice(0, 1);
}
