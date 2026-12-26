import {
  ArrowRight,
  BookOpen,
  BookOpenCheck,
  CalendarCheck2,
  ClipboardList,
  FileCheck2,
  MessageSquare,
  School,
  UserCheck,
  UserPlus,
  Users,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { hasAnyPermission, isPureTeacherPermissions } from "@/config/navigation";
import { PERMISSIONS, type Permission } from "@/server/authz/permissions";

interface QuickLinkItem {
  href: string;
  label: string;
  icon: LucideIcon;
  requiredPermissions?: readonly Permission[];
}

const TEACHER_QUICK_LINKS: readonly QuickLinkItem[] = [
  { href: "/app/attendance", label: "Absensi Harian", icon: CalendarCheck2 },
  { href: "/app/assessments", label: "Input Penilaian", icon: ClipboardList },
  { href: "/app/teaching", label: "Kelas Saya & TP/KD", icon: BookOpenCheck },
  { href: "/app/report-cards", label: "Rapor Digital", icon: FileCheck2 },
  { href: "/app/messages", label: "Pengumuman & Pesan", icon: MessageSquare },
];

const STAFF_QUICK_LINKS: readonly QuickLinkItem[] = [
  {
    href: "/app/teaching",
    label: "Kelas Saya & Mengajar",
    icon: BookOpenCheck,
    requiredPermissions: [
      PERMISSIONS.ASSESSMENT_WRITE_OWN,
      PERMISSIONS.REPORT_COMPILE_OWN,
    ],
  },
  {
    href: "/app/assessments",
    label: "Penilaian",
    icon: ClipboardList,
    requiredPermissions: [
      PERMISSIONS.ASSESSMENT_READ,
      PERMISSIONS.ASSESSMENT_WRITE_OWN,
      PERMISSIONS.ASSESSMENT_MANAGE,
    ],
  },
  {
    href: "/app/report-cards",
    label: "Rapor Digital",
    icon: FileCheck2,
    requiredPermissions: [
      PERMISSIONS.REPORT_READ,
      PERMISSIONS.REPORT_COMPILE_OWN,
      PERMISSIONS.REPORT_APPROVE,
      PERMISSIONS.REPORT_PUBLISH,
    ],
  },
  {
    href: "/app/students",
    label: "Siswa & Wali Murid",
    icon: Users,
    requiredPermissions: [PERMISSIONS.STUDENT_READ, PERMISSIONS.STUDENT_MANAGE],
  },
  {
    href: "/app/classes",
    label: "Rombel & Penugasan",
    icon: School,
    requiredPermissions: [PERMISSIONS.CLASS_READ, PERMISSIONS.CLASS_MANAGE],
  },
  {
    href: "/app/staff",
    label: "Guru & Staf",
    icon: UserCheck,
    requiredPermissions: [PERMISSIONS.STAFF_READ, PERMISSIONS.STAFF_MANAGE],
  },
  {
    href: "/app/admissions",
    label: "SPMB (Siswa Baru)",
    icon: UserPlus,
    requiredPermissions: [
      PERMISSIONS.ADMISSION_MANAGE,
      PERMISSIONS.ADMISSION_VERIFY,
    ],
  },
  {
    href: "/app/settings/curriculum",
    label: "Mapel & Bank TP/KD",
    icon: BookOpen,
    requiredPermissions: [PERMISSIONS.CURRICULUM_MANAGE],
  },
];

interface QuickLinksCardProps {
  permissions: readonly string[];
}

export function QuickLinksCard({
  permissions,
}: QuickLinksCardProps): React.JSX.Element {
  const visibleLinks = isPureTeacherPermissions(permissions)
    ? TEACHER_QUICK_LINKS
    : STAFF_QUICK_LINKS.filter((item) =>
        hasAnyPermission(permissions, item.requiredPermissions)
      ).slice(0, 6);

  return (
    <div className="min-w-0 overflow-hidden rounded-[24px] border border-border bg-card shadow-2xs sm:rounded-[28px]">
      <div className="border-b border-border px-4 py-3 sm:px-5 sm:py-3.5">
        <h2 className="text-sm font-semibold tracking-[-0.01em] text-foreground">
          Akses Cepat
        </h2>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Menu utama sesuai peran Anda.
        </p>
      </div>

      <div className="divide-y divide-border">
        {visibleLinks.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex min-w-0 items-center justify-between gap-3 px-4 py-2.5 transition-colors hover:bg-muted/40 sm:px-5 sm:py-3"
            >
              <span className="flex min-w-0 items-center gap-2.5 text-[13px] font-medium text-foreground sm:text-sm">
                <Icon className="size-4 shrink-0 text-muted-foreground" />
                <span className="truncate">{item.label}</span>
              </span>
              <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
            </Link>
          );
        })}
      </div>
    </div>
  );
}
