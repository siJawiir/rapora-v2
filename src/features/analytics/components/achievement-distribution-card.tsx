"use client";

import { Layers } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { SubjectDistributionItem } from "@/features/analytics/types/analytics.types";

interface AchievementDistributionCardProps {
  isEarlyChildhood: boolean;
  items: SubjectDistributionItem[];
}

export function AchievementDistributionCard({
  isEarlyChildhood,
  items,
}: AchievementDistributionCardProps): React.JSX.Element {
  return (
    <div className="space-y-4 rounded-xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-bold text-foreground">
            <Layers className="size-4 text-primary" />
            <span>
              {isEarlyChildhood
                ? "Distribusi Capaian Elemen PAUD (BB / MB / BSH / BSB)"
                : "Distribusi Rata-rata Nilai per Mata Pelajaran"}
            </span>
          </h3>
          <p className="text-xs text-muted-foreground">
            {isEarlyChildhood
              ? "Proporsi ketercapaian seluruh indikator pada semester aktif."
              : "Rata-rata capaian angka serta jumlah nilai di bawah KKTP."}
          </p>
        </div>

        {isEarlyChildhood && (
          <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
            <span className="inline-flex items-center gap-1"><span className="size-2 rounded-full bg-rose-500" />BB</span>
            <span className="inline-flex items-center gap-1"><span className="size-2 rounded-full bg-amber-400" />MB</span>
            <span className="inline-flex items-center gap-1"><span className="size-2 rounded-full bg-emerald-500" />BSH</span>
            <span className="inline-flex items-center gap-1"><span className="size-2 rounded-full bg-sky-500" />BSB</span>
          </div>
        )}
      </div>

      {items.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
          Belum ada data penilaian pada semester aktif.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const qTotal = Math.max(1, item.bbCount + item.mbCount + item.bshCount + item.bsbCount);
            const avgPercent = Math.min(100, Math.round(item.averageScore ?? 0));

            return (
              <div key={item.subjectId} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="truncate font-semibold text-foreground">{item.subjectName}</span>
                  {isEarlyChildhood ? (
                    <span className="shrink-0 text-[11px] text-muted-foreground tabular-nums">
                      {item.totalScores} nilai · BSB {item.bsbCount} · BB {item.bbCount}
                    </span>
                  ) : (
                    <Badge variant={item.belowKktpCount > 0 ? "warning" : "success"} className="text-[10px] tabular-nums">
                      Avg {item.averageScore ?? "—"} · &lt;KKTP {item.belowKktpCount}
                    </Badge>
                  )}
                </div>

                {isEarlyChildhood ? (
                  <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-muted">
                    <div className="bg-rose-500" style={{ width: `${(item.bbCount / qTotal) * 100}%` }} />
                    <div className="bg-amber-400" style={{ width: `${(item.mbCount / qTotal) * 100}%` }} />
                    <div className="bg-emerald-500" style={{ width: `${(item.bshCount / qTotal) * 100}%` }} />
                    <div className="bg-sky-500" style={{ width: `${(item.bsbCount / qTotal) * 100}%` }} />
                  </div>
                ) : (
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${avgPercent}%` }} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
