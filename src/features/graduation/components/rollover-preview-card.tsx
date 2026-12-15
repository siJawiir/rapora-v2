"use client";

import { AlertTriangle, ArrowRight, Layers } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { RolloverPreviewData } from "@/features/graduation/types/graduation.types";

interface RolloverPreviewCardProps {
  preview: RolloverPreviewData;
  targetYearName?: string;
}

export function RolloverPreviewCard({
  preview,
  targetYearName,
}: RolloverPreviewCardProps): React.JSX.Element {
  return (
    <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-4">
      <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
        <Layers className="size-4 text-primary" />
        <span>Kesiapan Data Sumber</span>
      </div>

      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-background p-3 text-xs">
        <div>
          <p className="text-[11px] text-muted-foreground">Tahun Sumber</p>
          <p className="font-semibold text-foreground">
            {preview.sourceYear?.name ?? "Belum dipilih"}
          </p>
        </div>
        {targetYearName && (
          <>
            <ArrowRight className="size-4 text-muted-foreground" />
            <div>
              <p className="text-[11px] text-muted-foreground">Tahun Tujuan</p>
              <p className="font-semibold text-primary">{targetYearName}</p>
            </div>
          </>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
        <div className="rounded-lg border border-border bg-background p-2.5">
          <p className="text-[11px] text-muted-foreground">Mapel Tingkat</p>
          <p className="mt-1 text-base font-bold tabular-nums">{preview.gradeSubjectsCount}</p>
        </div>
        <div className="rounded-lg border border-border bg-background p-2.5">
          <p className="text-[11px] text-muted-foreground">Master Rombel</p>
          <p className="mt-1 text-base font-bold tabular-nums">{preview.classGroupsCount}</p>
        </div>
        <div className="rounded-lg border border-border bg-background p-2.5">
          <p className="text-[11px] text-muted-foreground">Penugasan Guru</p>
          <p className="mt-1 text-base font-bold tabular-nums">
            {preview.teachingAssignmentsCount}
          </p>
        </div>
        <div className="rounded-lg border border-border bg-background p-2.5">
          <p className="text-[11px] text-muted-foreground">Kenaikan Final</p>
          <div className="mt-1">
            <Badge variant={preview.finalizedPromotionsCount > 0 ? "success" : "warning"}>
              {preview.finalizedPromotionsCount} siswa
            </Badge>
          </div>
        </div>
      </div>

      {preview.pendingPromotionsCount > 0 && (
        <div className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-300">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          <p>
            Masih ada {preview.pendingPromotionsCount} siswa non-akhir belum difinalisasi pada
            rapat kenaikan kelas.
          </p>
        </div>
      )}
    </div>
  );
}
