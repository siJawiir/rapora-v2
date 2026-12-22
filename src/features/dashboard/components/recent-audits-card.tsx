import type { DashboardAuditItem } from "@/features/dashboard/repositories/dashboard.repository";
import { formatIndonesianDate } from "@/lib/utils";

interface RecentAuditsCardProps {
  audits: DashboardAuditItem[];
}

export function RecentAuditsCard({
  audits,
}: RecentAuditsCardProps): React.JSX.Element {
  return (
    <div className="overflow-hidden rounded-[28px] border border-border bg-card shadow-2xs">
      <div className="border-b border-border px-5 py-4">
        <h2 className="text-base font-semibold tracking-tight text-foreground">
          Aktivitas Terbaru
        </h2>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Catatan perubahan terbaru di sekolah.
        </p>
      </div>

      <div className="divide-y divide-border">
        {audits.length === 0 ? (
          <p className="px-5 py-4 text-xs text-muted-foreground">
            Belum ada catatan aktivitas.
          </p>
        ) : (
          audits.map((log) => (
            <div
              key={log.id}
              className="flex items-start justify-between gap-3 px-5 py-3 text-xs"
            >
              <div className="min-w-0">
                <p className="truncate font-medium text-foreground">
                  {log.action}
                </p>
                <p className="truncate text-muted-foreground">
                  {log.actor?.name ?? "Sistem"} · {log.entityType}
                </p>
              </div>
              <span className="shrink-0 tabular-nums text-muted-foreground">
                {formatIndonesianDate(log.createdAt, {
                  day: "2-digit",
                  month: "short",
                })}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
