"use client";

import { Layers } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card } from "@/components/ui/card";
import type { SubjectDistributionItem } from "@/features/analytics/types/analytics.types";

interface AchievementDistributionCardProps {
  isEarlyChildhood: boolean;
  items: SubjectDistributionItem[];
}

function shortLabel(name: string): string {
  const trimmed = name.trim();
  return trimmed.length > 16 ? `${trimmed.slice(0, 15)}…` : trimmed;
}

export function AchievementDistributionCard({
  isEarlyChildhood,
  items,
}: AchievementDistributionCardProps): React.JSX.Element {
  const chartData = items.slice(0, 8).map((item) => ({
    ...item,
    shortName: shortLabel(item.subjectName),
    avgVal: item.averageScore ?? 0,
  }));

  return (
    <Card padding="none" className="space-y-4 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-bold text-foreground">
            <Layers className="size-4 text-primary" />
            <span>
              {isEarlyChildhood
                ? "Distribusi Capaian Elemen PAUD"
                : "Distribusi Rata-rata Nilai Mapel"}
            </span>
          </h3>
          <p className="text-xs text-muted-foreground">
            {isEarlyChildhood
              ? "Jumlah capaian BB, MB, BSH, dan BSB per elemen pada semester aktif."
              : "Rata-rata capaian angka per mata pelajaran pada semester aktif."}
          </p>
        </div>

        {isEarlyChildhood ? (
          <div className="flex flex-wrap items-center gap-2 text-[10px] text-muted-foreground">
            <span className="inline-flex items-center gap-1"><span className="size-2 rounded-full bg-rose-500" />BB</span>
            <span className="inline-flex items-center gap-1"><span className="size-2 rounded-full bg-amber-400" />MB</span>
            <span className="inline-flex items-center gap-1"><span className="size-2 rounded-full bg-primary-solid" />BSH</span>
            <span className="inline-flex items-center gap-1"><span className="size-2 rounded-full bg-emerald-500" />BSB</span>
          </div>
        ) : null}
      </div>

      {chartData.length === 0 ? (
        <div className="rounded-[20px] border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
          Belum ada data penilaian pada semester aktif.
        </div>
      ) : (
        <div className="h-56 w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis
                dataKey="shortName"
                tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                domain={isEarlyChildhood ? [0, "auto"] : [0, 100]}
                tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--popover)",
                  border: "1px solid var(--border)",
                  borderRadius: "16px",
                  fontSize: "12px",
                  color: "var(--popover-foreground)",
                }}
              />
              {isEarlyChildhood ? (
                <>
                  <Bar dataKey="bbCount" name="BB" stackId="paud" fill="#f43f5e" />
                  <Bar dataKey="mbCount" name="MB" stackId="paud" fill="#fbbf24" />
                  <Bar dataKey="bshCount" name="BSH" stackId="paud" fill="var(--primary-solid)" />
                  <Bar dataKey="bsbCount" name="BSB" stackId="paud" fill="#10b981" radius={[6, 6, 0, 0]} />
                </>
              ) : (
                <Bar dataKey="avgVal" name="Rata-rata" fill="var(--primary)" radius={[8, 8, 0, 0]} />
              )}
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}
