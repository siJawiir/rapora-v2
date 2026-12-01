import {
  CalendarCheck2,
  FileText,
  HeartHandshake,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { EmptyState } from "@/components/feedback/empty-state";
import { PortalPageHeader } from "@/components/portal/portal-page-header";
import { StatsCard } from "@/components/shared/stats-card";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const SEVEN_HABITS = [
  "Bangun Pagi",
  "Beribadah",
  "Berolahraga",
  "Makan Sehat & Bergizi",
  "Gemar Belajar",
  "Bermasyarakat",
  "Tidur Cepat",
];

export default function PortalHomePage(): React.JSX.Element {
  return (
    <div className="space-y-6">
      <PortalPageHeader
        title="Ringkasan Perkembangan"
        description="Pantau kehadiran, capaian belajar, jurnal kebiasaan, dan rapor resmi anak secara transparan."
        badge={<Badge variant="success">Portal Aktif</Badge>}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatsCard
          label="Kehadiran Bulan Ini"
          value="—"
          hint="Rekap otomatis dari absensi harian"
          icon={CalendarCheck2}
          tone="success"
        />
        <StatsCard
          label="Capaian TP / KD"
          value="—"
          hint="Terbarui saat asesmen dipublikasikan"
          icon={TrendingUp}
          tone="primary"
        />
        <StatsCard
          label="Rapor Tersedia"
          value={0}
          hint="Dilengkapi QR verifikasi & AI explainer"
          icon={FileText}
          tone="warning"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Sparkles className="size-4 text-primary" />
            Gerakan 7 Kebiasaan Anak Indonesia Hebat
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {SEVEN_HABITS.map((habit) => (
              <div
                key={habit}
                className="rounded-xl border border-border/70 bg-muted/25 px-3 py-2 text-xs font-medium"
              >
                {habit}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <EmptyState
        icon={<HeartHandshake className="size-6" />}
        title="Belum ada data siswa yang tertaut"
        description="Setelah Admin Sekolah menautkan akun Anda dengan profil siswa, seluruh perkembangan harian, izin online, dan rapor digital akan tampil otomatis di sini."
      />
    </div>
  );
}
