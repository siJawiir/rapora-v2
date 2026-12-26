import { ArrowRight, CheckCircle2, Megaphone } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type {
  DashboardActionTask,
  DashboardAnnouncementSummary,
} from "@/features/dashboard/repositories/dashboard-tasks.repository";

interface ActionTasksCardProps {
  tasks: DashboardActionTask[];
  recentAnnouncements: DashboardAnnouncementSummary[];
}

export function ActionTasksCard({
  tasks,
  recentAnnouncements,
}: ActionTasksCardProps): React.JSX.Element {
  return (
    <Card padding="none" className="min-w-0 rounded-[24px] sm:rounded-[28px]">
      <CardHeader className="flex flex-row items-center justify-between gap-2 border-b border-border px-4 py-3 sm:px-5 sm:py-4">
        <CardTitle>Tugas Hari Ini</CardTitle>
        <Badge variant={tasks.length > 0 ? "warning" : "success"} className="shrink-0">
          {tasks.length > 0 ? `${tasks.length} Perlu Tindak Lanjut` : "Semua Beres"}
        </Badge>
      </CardHeader>

      <CardContent className="space-y-3.5 p-3.5 sm:space-y-4 sm:p-5">
        {tasks.length === 0 ? (
          <div className="flex items-center gap-2 rounded-full border border-border/70 bg-muted/25 px-4 py-2.5 text-xs text-muted-foreground">
            <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
            <span>Tidak ada tugas mendesak yang tertunda saat ini.</span>
          </div>
        ) : (
          <div className="divide-y divide-border overflow-hidden rounded-3xl border border-border">
            {tasks.map((task) => (
              <Link
                key={task.key}
                href={task.href}
                className="flex min-w-0 items-center justify-between gap-2.5 px-3.5 py-2.5 transition-colors hover:bg-muted/40 sm:px-4 sm:py-3"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-semibold text-foreground sm:text-sm">
                    {task.label}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {task.detail}
                  </p>
                </div>
                <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
              </Link>
            ))}
          </div>
        )}

        {recentAnnouncements.length > 0 ? (
          <div className="space-y-2 border-t border-border pt-3.5">
            <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Megaphone className="size-3.5 text-primary" />
                <span>Pengumuman Terbaru</span>
              </span>
              <Link href="/app/messages" className="text-primary hover:underline">
                Lihat Semua
              </Link>
            </div>
            {recentAnnouncements.map((ann) => (
              <Link
                key={ann.id}
                href="/app/messages"
                className="flex items-center justify-between gap-2 text-xs text-foreground transition-colors hover:text-primary"
              >
                <span className="truncate">{ann.title}</span>
                <span className="shrink-0 text-[11px] text-muted-foreground tabular-nums">
                  {ann.publishAt.slice(0, 10)}
                </span>
              </Link>
            ))}
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
