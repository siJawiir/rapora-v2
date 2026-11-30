import {
  ArrowRight,
  BookOpenCheck,
  CalendarCheck2,
  CheckCircle2,
  Circle,
  FileCheck2,
  GraduationCap,
  Sparkles,
  Users,
} from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const ONBOARDING_STEPS = [
  { label: "Profil sekolah, jenjang & pilihan madrasah/umum", done: false },
  { label: "Tahun ajaran, semester & pilihan kurikulum (KM / K-13)", done: false },
  { label: "Master mapel (preset) & struktur per tingkat", done: false },
  { label: "Kebijakan penilaian & KKTP/KKM", done: false },
  { label: "Data guru, siswa & wali murid (impor Excel / migrasi v1)", done: false },
  { label: "Rombel, penempatan siswa & penugasan mengajar", done: false },
];

export default function StaffDashboardPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Beranda Sekolah"
        description="Ringkasan tugas hari ini dan status kesiapan operasional sekolah."
        badge={<Badge variant="default">Fase 0 · Fondasi Aktif</Badge>}
        actions={
          <Button asChild>
            <Link href="/app/setup">
              <Sparkles className="h-4 w-4" />
              Mulai Wizard Setup
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Siswa Aktif"
          value={0}
          hint="Siap impor Excel atau migrasi v1"
          icon={Users}
          tone="primary"
        />
        <StatCard
          label="Kehadiran Hari Ini"
          value="—"
          hint="Belum ada absensi hari ini"
          icon={CalendarCheck2}
          tone="success"
        />
        <StatCard
          label="Progres Input Rapor"
          value="0%"
          hint="Periode rapor belum dibuka"
          icon={FileCheck2}
          tone="warning"
        />
        <StatCard
          label="Kandidat Kelulusan / SPMB"
          value={0}
          hint="Fase pasca-MVP paralel"
          icon={GraduationCap}
          tone="primary"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <div>
                <CardTitle className="text-base">
                  Checklist Kesiapan Sekolah
                </CardTitle>
                <CardDescription>
                  Ikuti langkah terpandu ini agar sekolah langsung siap
                  digunakan tanpa bingung urutan menu master.
                </CardDescription>
              </div>
              <Badge variant="warning">0 / 6 Selesai</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {ONBOARDING_STEPS.map((step, index) => (
              <div
                key={step.label}
                className="flex items-center justify-between gap-3 rounded-lg border bg-background/60 px-3.5 py-2.5"
              >
                <div className="flex items-center gap-3">
                  {step.done ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  ) : (
                    <Circle className="h-4 w-4 shrink-0 text-muted-foreground" />
                  )}
                  <span className="text-sm">
                    <span className="font-semibold text-muted-foreground mr-1.5">
                      {index + 1}.
                    </span>
                    {step.label}
                  </span>
                </div>
                <Badge variant="outline">Fase 1</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Akses Cepat Peran</CardTitle>
            <CardDescription>
              Navigasi berbasis tugas untuk operasional harian.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            <Link
              href="/app/teaching"
              className="flex items-center justify-between rounded-lg border p-3 hover:bg-accent transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <BookOpenCheck className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium">Kelas Saya &amp; Gradebook</span>
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
            </Link>
            <Link
              href="/app/attendance"
              className="flex items-center justify-between rounded-lg border p-3 hover:bg-accent transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <CalendarCheck2 className="h-4 w-4 text-emerald-600" />
                <span className="text-sm font-medium">Absensi Harian 1-Tap</span>
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
            </Link>
            <Link
              href="/app/report-cards"
              className="flex items-center justify-between rounded-lg border p-3 hover:bg-accent transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <FileCheck2 className="h-4 w-4 text-amber-600" />
                <span className="text-sm font-medium">Papan Progres Rapor</span>
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
