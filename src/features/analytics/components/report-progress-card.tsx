"use client";

import { FileCheck2, Target } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type {
  ClassReportProgressItem,
  WeakObjectiveItem,
} from "@/features/analytics/types/analytics.types";

interface ReportProgressCardProps {
  classProgress: ClassReportProgressItem[];
  weakObjectives: WeakObjectiveItem[];
}

export function ReportProgressCard({
  classProgress,
  weakObjectives,
}: ReportProgressCardProps): React.JSX.Element {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="space-y-3 rounded-xl border border-border bg-card p-4">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-bold text-foreground">
            <FileCheck2 className="size-4 text-primary" />
            <span>Progres Penerbitan Rapor per Rombel</span>
          </h3>
          <p className="text-xs text-muted-foreground">
            Rekap rapor terbit dibanding total siswa aktif tiap rombel.
          </p>
        </div>

        {classProgress.length === 0 ? (
          <p className="py-4 text-center text-xs text-muted-foreground">Belum ada data rombel.</p>
        ) : (
          <div className="space-y-2.5">
            {classProgress.map((cg) => {
              const pct =
                cg.totalStudents > 0
                  ? Math.round((cg.publishedCount / cg.totalStudents) * 100)
                  : 0;
              return (
                <div key={cg.classGroupId} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-foreground">
                      {cg.className} <span className="font-normal text-muted-foreground">({cg.gradeLevelName})</span>
                    </span>
                    <span className="text-[11px] text-muted-foreground tabular-nums">
                      {cg.publishedCount}/{cg.totalStudents} terbit ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-emerald-500" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="space-y-3 rounded-xl border border-border bg-card p-4">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-bold text-foreground">
            <Target className="size-4 text-amber-600" />
            <span>Top 5 TP / Indikator Butuh Penguatan</span>
          </h3>
          <p className="text-xs text-muted-foreground">
            Tujuan pembelajaran dengan proporsi BB atau nilai di bawah KKTP tertinggi.
          </p>
        </div>

        {weakObjectives.length === 0 ? (
          <p className="py-4 text-center text-xs text-muted-foreground">
            Belum ada indikator yang tertinggal secara signifikan.
          </p>
        ) : (
          <div className="space-y-2">
            {weakObjectives.map((obj) => (
              <div
                key={obj.objectiveId}
                className="flex items-start justify-between gap-2 rounded-lg border border-border/70 bg-muted/20 p-2.5 text-xs"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-1.5">
                    <Badge variant="outline" className="font-mono text-[10px]">
                      {obj.code}
                    </Badge>
                    <span className="truncate font-semibold text-foreground">{obj.subjectName}</span>
                  </div>
                  <p className="line-clamp-2 text-[11px] text-muted-foreground">{obj.description}</p>
                </div>
                <Badge variant="warning" className="shrink-0 text-[10px] tabular-nums">
                  {obj.strugglingRatePercent}%
                </Badge>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
