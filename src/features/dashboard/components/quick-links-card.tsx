import {
  ArrowRight,
  BookOpen,
  BookOpenCheck,
  ClipboardList,
  FileCheck2,
  School,
  UserCheck,
  UserPlus,
  Users,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { hasAnyPermission } from "@/config/navigation";
import { PERMISSIONS, type Permission } from "@/server/authz/permissions";

interface QuickLinkItem {
  href: string;
  label: string;
  icon: LucideIcon;
  requiredPermissions: readonly Permission[];
}

const QUICK_LINKS: readonly QuickLinkItem[] = [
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
    label: "Asesmen & Gradebook",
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
  const visibleLinks = QUICK_LINKS.filter((item) =>
    hasAnyPermission(permissions, item.requiredPermissions)
  ).slice(0, 6);

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="border-b border-border px-5 py-4">
        <h2 className="text-base font-semibold tracking-tight text-foreground">
          Akses Cepat
        </h2>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Modul yang tersedia sesuai peran Anda.
        </p>
      </div>

      <div className="divide-y divide-border">
        {visibleLinks.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center justify-between gap-3 px-5 py-3 transition-colors hover:bg-muted/40"
            >
              <span className="flex items-center gap-2.5 text-sm font-medium text-foreground">
                <Icon className="size-4 text-muted-foreground" />
                <span>{item.label}</span>
              </span>
              <ArrowRight className="size-4 text-muted-foreground" />
            </Link>
          );
        })}
      </div>
    </div>
  );
}
