import {
  BookOpenCheck,
  CalendarCheck2,
  ClipboardList,
  FileCheck2,
  Home,
  MessageCircle,
  MessageSquare,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { PERMISSIONS, type Permission } from "@/server/authz/permissions";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  requiredPermissions?: readonly Permission[];
}

export interface NavGroup {
  id: string;
  label: string;
  items: NavItem[];
}

export const TEACHER_NAV_GROUPS: NavGroup[] = [
  {
    id: "teacher",
    label: "Menu Guru",
    items: [
      { label: "Beranda", href: "/app", icon: Home },
      { label: "Kelas Saya", href: "/app/teaching", icon: BookOpenCheck },
      { label: "Absensi", href: "/app/attendance", icon: CalendarCheck2 },
      { label: "Penilaian", href: "/app/assessments", icon: ClipboardList },
      { label: "Rapor", href: "/app/report-cards", icon: FileCheck2 },
      { label: "Pesan", href: "/app/messages", icon: MessageSquare },
    ],
  },
];

export const TEACHER_MOBILE_BOTTOM_NAV: NavItem[] = [
  { label: "Beranda", href: "/app", icon: Home },
  { label: "Absensi", href: "/app/attendance", icon: CalendarCheck2 },
  { label: "Penilaian", href: "/app/assessments", icon: ClipboardList },
  { label: "Rapor", href: "/app/report-cards", icon: FileCheck2 },
  { label: "Pesan", href: "/app/messages", icon: MessageSquare },
];

export const PORTAL_MOBILE_NAV: NavItem[] = [
  { label: "Beranda", href: "/portal", icon: Home },
  { label: "Rapor", href: "/portal/report-cards", icon: FileCheck2 },
  { label: "Absen & Izin", href: "/portal/attendance", icon: CalendarCheck2 },
  { label: "Kebiasaan", href: "/portal/habits", icon: Sparkles },
  {
    label: "Pesan",
    href: "/portal/messages",
    icon: MessageCircle,
    requiredPermissions: [PERMISSIONS.MESSAGE_USE],
  },
];

export function isPureTeacherPermissions(
  userPermissions: readonly string[]
): boolean {
  if (userPermissions.includes(PERMISSIONS.ALL)) return false;
  if (!userPermissions.includes(PERMISSIONS.ASSESSMENT_WRITE_OWN)) return false;
  const managementPermissions = [
    PERMISSIONS.STUDENT_MANAGE,
    PERMISSIONS.CLASS_MANAGE,
    PERMISSIONS.STAFF_READ,
    PERMISSIONS.STAFF_MANAGE,
    PERMISSIONS.REPORT_APPROVE,
    PERMISSIONS.REPORT_PUBLISH,
    PERMISSIONS.ANALYTICS_SCHOOL,
    PERMISSIONS.SCHOOL_MANAGE,
    PERMISSIONS.SETTINGS_MANAGE,
  ];
  return !managementPermissions.some((p) => userPermissions.includes(p));
}

export function filterPortalNav(
  userPermissions: readonly string[],
  isStudentOnly = false
): NavItem[] {
  return PORTAL_MOBILE_NAV.filter((item) => {
    if (isStudentOnly && item.href === "/portal/messages") return false;
    return hasAnyPermission(userPermissions, item.requiredPermissions);
  }).map((item) => {
    if (isStudentOnly && item.href === "/portal/attendance") {
      return { ...item, label: "Kehadiran" };
    }
    return item;
  });
}

export function hasAnyPermission(
  userPermissions: readonly string[],
  required?: readonly Permission[]
): boolean {
  if (!required || required.length === 0) return true;
  if (userPermissions.includes(PERMISSIONS.ALL)) return true;
  return required.some((perm) => userPermissions.includes(perm));
}

export function isNavItemActive(pathname: string, href: string): boolean {
  if (href === "/app" || href === "/portal") {
    return pathname === href;
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}
