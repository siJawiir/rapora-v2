"use client";

import { Badge } from "@/components/ui/badge";
import type { StudentAttendanceRecapRow } from "@/features/attendance/utils/attendance-helpers";
import { cn } from "@/lib/utils";

interface AttendanceRecapMobileCardsProps {
  rows: StudentAttendanceRecapRow[];
}

function getRateBadgeVariant(
  rate: number | null
): "default" | "success" | "warning" | "danger" {
  if (rate === null) return "default";
  if (rate >= 90) return "success";
  if (rate >= 75) return "warning";
  return "danger";
}

export function AttendanceRecapMobileCards({
  rows,
}: AttendanceRecapMobileCardsProps): React.JSX.Element {
  if (rows.length === 0) {
    return (
      <div className="rounded-[24px] border border-border bg-card px-4 py-10 text-center text-sm text-muted-foreground md:hidden">
        Belum ada data rekap absensi pada periode yang dipilih.
      </div>
    );
  }

  return (
    <div className="space-y-2.5 md:hidden">
      {rows.map((row, idx) => {
        const { summary } = row;
        const orderText = String(row.rollNumber ?? idx + 1).padStart(2, "0");
        const rateLabel =
          summary.attendanceRate === null ? "—" : `${summary.attendanceRate}%`;
        const stats = [
          { code: "H", value: summary.present, danger: false },
          { code: "S", value: summary.sick, danger: false },
          { code: "I", value: summary.permit, danger: false },
          { code: "A", value: summary.absent, danger: summary.absent > 0 },
          { code: "T", value: summary.late, danger: false },
          { code: "D", value: summary.dispensation, danger: false },
        ];

        return (
          <div
            key={row.studentId}
            className="space-y-2.5 rounded-[24px] border border-border bg-card p-3.5 shadow-2xs"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 items-start gap-2.5">
                <span className="pt-0.5 text-[11px] font-semibold text-muted-foreground tabular-nums">
                  {orderText}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-semibold text-foreground">
                    {row.fullName}
                  </p>
                  <p className="text-[11px] text-muted-foreground tabular-nums">
                    {row.gender} · NIS {row.nis ?? "-"} · {summary.total} hari
                  </p>
                </div>
              </div>

              <Badge
                variant={getRateBadgeVariant(summary.attendanceRate)}
                className="shrink-0 tabular-nums"
              >
                {rateLabel}
              </Badge>
            </div>

            <div className="grid grid-cols-6 gap-1">
              {stats.map((item) => (
                <div
                  key={item.code}
                  className={cn(
                    "flex flex-col items-center rounded-2xl border py-1 tabular-nums",
                    item.danger
                      ? "border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400"
                      : "border-border/70 bg-muted/35 text-foreground"
                  )}
                >
                  <span className="text-[10px] font-bold text-muted-foreground">
                    {item.code}
                  </span>
                  <span className="text-xs font-semibold">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
