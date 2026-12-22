"use client";

import { CalendarCheck2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Scrollable } from "@/components/ui/scrollable";
import type {
  AttendanceDayPoint,
  AttendanceRiskStudent,
} from "@/features/analytics/types/analytics.types";

interface AttendanceTrendCardProps {
  trend: AttendanceDayPoint[];
  riskStudents: AttendanceRiskStudent[];
  averageRate: number;
}

export function AttendanceTrendCard({
  trend,
  riskStudents,
  averageRate,
}: AttendanceTrendCardProps): React.JSX.Element {
  return (
    <div className="space-y-4 rounded-xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-bold text-foreground">
            <CalendarCheck2 className="size-4 text-primary" />
            <span>Tren Kehadiran 14 Hari Terakhir</span>
          </h3>
          <p className="text-xs text-muted-foreground">
            Rata-rata tingkat kehadiran: <strong className="text-foreground">{averageRate}%</strong>
          </p>
        </div>
        <Badge variant={averageRate >= 90 ? "success" : "warning"} className="text-xs">
          {averageRate >= 90 ? "Stabil" : "Perlu Atensi"}
        </Badge>
      </div>

      {trend.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
          Belum ada catatan absensi dalam 30 hari terakhir.
        </div>
      ) : (
        <Scrollable orientation="horizontal" className="w-full pb-1">
          <div className="flex min-w-max items-end gap-2 pt-4">
            {trend.map((day) => (
              <div key={day.date} className="flex w-9 flex-col items-center gap-1.5">
                <span className="text-[10px] font-semibold text-muted-foreground tabular-nums">
                  {day.ratePercent}%
                </span>
                <div className="flex h-24 w-5 items-end overflow-hidden rounded-full bg-muted/60">
                  <div
                    className="w-full rounded-full bg-primary transition-all"
                    style={{ height: `${Math.max(8, day.ratePercent)}%` }}
                  />
                </div>
                <span className="text-[10px] text-muted-foreground tabular-nums">{day.label}</span>
              </div>
            ))}
          </div>
        </Scrollable>
      )}

      {riskStudents.length > 0 && (
        <div className="space-y-2 border-t border-border/70 pt-3">
          <p className="text-xs font-semibold text-foreground">
            Siswa Paling Sering Absen (30 Hari)
          </p>
          <div className="grid gap-1.5 sm:grid-cols-2">
            {riskStudents.map((st) => (
              <div
                key={st.studentId}
                className="flex items-center justify-between gap-2 rounded-lg border border-border/70 bg-muted/20 px-2.5 py-1.5 text-xs"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-foreground">{st.fullName}</p>
                  <p className="text-[10px] text-muted-foreground">{st.className}</p>
                </div>
                <div className="shrink-0 text-right tabular-nums">
                  <Badge variant={st.absentCount >= 3 ? "danger" : "warning"} className="text-[10px]">
                    Alpa {st.absentCount} · S/I {st.sickOrPermitCount}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
