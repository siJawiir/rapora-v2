"use client";

import { CalendarCheck2 } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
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
    <Card padding="none" className="space-y-4 p-4 sm:p-5">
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
        <div className="rounded-[20px] border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
          Belum ada catatan absensi dalam 30 hari terakhir.
        </div>
      ) : (
        <div className="h-52 w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trend} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="raporaAttFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="var(--primary)" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v: number) => `${v}%`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--popover)",
                  border: "1px solid var(--border)",
                  borderRadius: "16px",
                  fontSize: "12px",
                  color: "var(--popover-foreground)",
                }}
                formatter={(value) => [`${String(value ?? 0)}%`, "Kehadiran"]}
              />
              <Area
                type="monotone"
                dataKey="ratePercent"
                stroke="var(--primary)"
                strokeWidth={2}
                fill="url(#raporaAttFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {riskStudents.length > 0 ? (
        <div className="space-y-2 border-t border-border/70 pt-3">
          <p className="text-xs font-semibold text-foreground">
            Siswa Paling Sering Absen (30 Hari)
          </p>
          <div className="grid gap-1.5 sm:grid-cols-2">
            {riskStudents.map((st) => (
              <div
                key={st.studentId}
                className="flex items-center justify-between gap-2 rounded-[18px] border border-border/70 bg-muted/20 px-3 py-2 text-xs"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-foreground">{st.fullName}</p>
                  <p className="text-[10px] text-muted-foreground">{st.className}</p>
                </div>
                <Badge
                  variant={st.absentCount >= 3 ? "danger" : "warning"}
                  className="shrink-0 text-[10px] tabular-nums"
                >
                  Alpa {st.absentCount} · S/I {st.sickOrPermitCount}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </Card>
  );
}
