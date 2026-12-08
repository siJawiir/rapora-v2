import {
  BarChart3,
  GraduationCap,
  Settings,
  UserPlus,
  Users,
} from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EmptyState } from "@/components/feedback/empty-state";
import { PortalPageHeader } from "@/components/portal/portal-page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  SETTINGS_HUB_PERMISSIONS,
  hasAnyPermission,
} from "@/config/navigation";
import { requirePagePermission } from "@/server/authz/guards";
import { PERMISSIONS } from "@/server/authz/permissions";

const MODULE_META = {
  students: {
    title: "Data Induk Siswa & Rombel",
    phase: "Fase 1",
    icon: Users,
    requiredPermissions: [PERMISSIONS.STUDENT_READ, PERMISSIONS.STUDENT_MANAGE],
    description:
      "Profil siswa 360°, penempatan rombel, relasi kakak-adik ke wali murid, impor Excel/Dapodik, dan migrasi data v1.",
  },
  graduation: {
    title: "Kenaikan Kelas, Kelulusan & Mutasi",
    phase: "Fase 6 & 7 (Paralel)",
    icon: GraduationCap,
    requiredPermissions: [
      PERMISSIONS.PROMOTION_PROPOSE,
      PERMISSIONS.PROMOTION_FINALIZE,
      PERMISSIONS.GRADUATION_MANAGE,
    ],
    description:
      "Usulan kenaikan kelas, rollover tahun ajaran baru, batch kelulusan, DKN, TKA, SKL ber-QR, surat pindah, dan arsip alumni.",
  },
  admissions: {
    title: "SPMB (Penerimaan Murid Baru)",
    phase: "Fase 6 & 7 (Paralel)",
    icon: UserPlus,
    requiredPermissions: [
      PERMISSIONS.ADMISSION_MANAGE,
      PERMISSIONS.ADMISSION_VERIFY,
    ],
    description:
      "Halaman pendaftaran publik, jalur & kuota Permendikdasmen 3/2025, verifikasi berkas berbantuan AI, seleksi otomatis, dan konversi ke Siswa.",
  },
  analytics: {
    title: "Analitik Sekolah & AI Suite",
    phase: "Fase 5 & 8",
    icon: BarChart3,
    requiredPermissions: [
      PERMISSIONS.ANALYTICS_SCHOOL,
      PERMISSIONS.ANALYTICS_OWN,
    ],
    description:
      "Early warning siswa berisiko, distribusi nilai, ketercapaian TP/KD, QA check rapor, dan asisten analitik berbasis DeepSeek.",
  },
  settings: {
    title: "Pengaturan Sekolah & Master Data",
    phase: "Fase 1",
    icon: Settings,
    requiredPermissions: SETTINGS_HUB_PERMISSIONS,
    description:
      "Profil sekolah, tahun ajaran, master mapel (flag default wali kelas), kebijakan penilaian (KM/K-13/PAUD), template rapor, peran, AI, dan Audit Log.",
  },
} as const;

type ModuleKey = keyof typeof MODULE_META;

export default async function StaffModulePlaceholderPage({
  params,
}: {
  params: Promise<{ module: string }>;
}): Promise<React.JSX.Element> {
  const { module } = await params;
  if (!(module in MODULE_META)) {
    notFound();
  }

  const meta = MODULE_META[module as ModuleKey];
  const ctx = await requirePagePermission(meta.requiredPermissions);
  const canManageSetup = hasAnyPermission(ctx.permissions, [
    PERMISSIONS.SCHOOL_MANAGE,
    PERMISSIONS.SETTINGS_MANAGE,
  ]);
  const Icon = meta.icon;

  return (
    <div className="space-y-6">
      <PortalPageHeader
        title={meta.title}
        description={meta.description}
        badge={<Badge variant="warning">Jadwal: {meta.phase}</Badge>}
      />

      <EmptyState
        icon={<Icon className="size-6" />}
        title={`Modul ${meta.title} siap dibangun`}
        description="Schema database Prisma 7, hak akses RBAC, dan fondasi Server Action untuk modul ini sudah tersedia. Fitur interaktif lengkap akan dikerjakan pada fase terjadwal."
        action={
          <>
            <Button className="rounded-lg" render={<Link href="/app" />}>
              Kembali ke Beranda
            </Button>
            {canManageSetup && (
              <Button
                variant="outline"
                className="rounded-lg"
                render={<Link href="/app/setup" />}
              >
                Buka Wizard Setup
              </Button>
            )}
          </>
        }
      />
    </div>
  );
}
