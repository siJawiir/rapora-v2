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
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2 border-b border-border p-4">
        <CardTitle className="text-base">Tugas Hari Ini</CardTitle>
        <Badge variant={tasks.length > 0 ? "warning" : "success"}>
          {tasks.length > 0 ? `${tasks.length} Perlu Tindak Lanjut` : "Semua Beres"}
        </Badge>
      </CardHeader>

      <CardContent className="space-y-4 p-4">
        {tasks.length === 0 ? (
          <div className="flex items-center gap-2 rounded-lg border border-border/70 bg-muted/20 px-3 py-2.5 text-xs text-muted-foreground">
            <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
            <span>Tidak ada tugas mendesak yang tertunda saat ini.</span>
          </div>
        ) : (
          <div className="divide-y divide-border rounded-xl border border-border">
            {tasks.map((task) => (
              <Link
                key={task.key}
                href={task.href}
                className="flex items-center justify-between gap-3 px-3.5 py-2.5 transition-colors hover:bg-muted/40"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">{task.label}</p>
                  <p className="truncate text-xs text-muted-foreground">{task.detail}</p>
                </div>
                <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
              </Link>
            ))}
          </div>
        )}

        {recentAnnouncements.length > 0 && (
          <div className="space-y-2 border-t border-border pt-3">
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
                className="flex items-center justify-between gap-2 text-xs text-foreground hover:text-primary"
              >
                <span className="truncate">{ann.title}</span>
                <span className="shrink-0 text-[11px] text-muted-foreground">
                  {ann.publishAt.slice(0, 10)}
                </span>
              </Link>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
