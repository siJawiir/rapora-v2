import { Activity } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { DashboardAuditItem } from "@/features/dashboard/repositories/dashboard.repository";
import { formatIndonesianDate } from "@/lib/utils";

interface RecentAuditsCardProps {
  audits: DashboardAuditItem[];
}

export function RecentAuditsCard({
  audits,
}: RecentAuditsCardProps): React.JSX.Element {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Activity className="size-4 text-primary" />
          Aktivitas Terbaru
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2.5">
        {audits.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            Belum ada catatan aktivitas.
          </p>
        ) : (
          audits.map((log) => (
            <div
              key={log.id}
              className="flex items-start justify-between gap-2 border-b border-border/60 pb-2 text-xs last:border-0 last:pb-0"
            >
              <div className="min-w-0">
                <p className="truncate font-semibold text-foreground">
                  {log.action}
                </p>
                <p className="truncate text-muted-foreground">
                  {log.actor?.name ?? "Sistem"} · {log.entityType}
                </p>
              </div>
              <span className="shrink-0 text-xs text-muted-foreground">
                {formatIndonesianDate(log.createdAt, {
                  day: "2-digit",
                  month: "short",
                })}
              </span>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
