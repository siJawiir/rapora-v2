import {
  CalendarCheck2,
  FileCheck2,
  Home,
  MessageCircle,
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

export const PORTAL_MOBILE_NAV: NavItem[] = [
  { label: "Beranda", href: "/portal", icon: Home },
  { label: "Rapor", href: "/portal/report-cards", icon: FileCheck2 },
  { label: "Kehadiran", href: "/portal/attendance", icon: CalendarCheck2 },
  { label: "Kebiasaan", href: "/portal/habits", icon: Sparkles },
  { label: "Pesan", href: "/portal/messages", icon: MessageCircle },
];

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
