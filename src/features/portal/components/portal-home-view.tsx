import {
  ArrowRight,
  CalendarCheck2,
  FileText,
  Megaphone,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { StatsCard } from "@/components/shared/stats-card";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type {
  PortalOverviewData,
  PortalStudentOption,
} from "@/features/portal/types/portal.types";

interface PortalHomeViewProps {
  student: PortalStudentOption;
  overview: PortalOverviewData;
}

export function PortalHomeView({
  student,
  overview,
}: PortalHomeViewProps): React.JSX.Element {
  const qs = `?studentId=${student.id}`;
  const links = [
    { href: `/portal/report-cards${qs}`, label: "Lihat Rapor Digital & QR", icon: FileText },
    { href: `/portal/attendance${qs}`, label: "Kehadiran & Ajukan Izin", icon: CalendarCheck2 },
    { href: `/portal/habits${qs}`, label: "Isi Jurnal 7 Kebiasaan", icon: Sparkles },
    { href: `/portal/messages${qs}`, label: "Pesan dengan Wali Kelas", icon: MessageCircle },
  ];

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatsCard
          label="Kehadiran Tercatat"
          value={overview.attendanceRate === null ? "—" : `${overview.attendanceRate}%`}
          hint={`${overview.attendanceTotal} hari tercatat`}
          icon={CalendarCheck2}
          tone="success"
        />
        <StatsCard
          label="7 Kebiasaan (7 Hari)"
          value={`${overview.habitPercent}%`}
          hint={`${overview.habitCompletedChecks} kebiasaan tercatat`}
          icon={Sparkles}
          tone="primary"
        />
        <StatsCard
          label="Rapor Terbit"
          value={overview.publishedReportsCount}
          hint="Dilengkapi verifikasi QR & AI explainer"
          icon={FileText}
          tone="warning"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {links.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3.5 text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-muted/30"
            >
              <span className="flex items-center gap-2.5">
                <Icon className="size-4 text-primary" />
                <span>{item.label}</span>
              </span>
              <ArrowRight className="size-4 text-muted-foreground" />
            </Link>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Megaphone className="size-4 text-primary" />
            <span>Pengumuman Terbaru Sekolah</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {overview.announcements.length === 0 ? (
            <p className="text-sm text-muted-foreground">Belum ada pengumuman terbaru.</p>
          ) : (
            overview.announcements.map((ann) => (
              <div key={ann.id} className="rounded-xl border border-border/70 bg-muted/20 p-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {ann.isPinned && <Badge variant="warning">Penting</Badge>}
                  <p className="text-sm font-semibold text-foreground">{ann.title}</p>
                </div>
                <p className="mt-1 whitespace-pre-line text-xs text-muted-foreground">{ann.body}</p>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
