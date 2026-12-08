"use client";

import { FileEdit, Printer } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { ReportCardItem } from "@/features/report-cards/types/report-card.types";
import {
  computeStudentAverage,
  REPORT_CARD_STATUS_META,
} from "@/features/report-cards/utils/report-card-helpers";

interface ReportCardRowProps {
  card: ReportCardItem;
  index: number;
  periodId: string;
  canCompile: boolean;
  onEdit: (card: ReportCardItem) => void;
}

export function ReportCardRow({
  card,
  index,
  periodId,
  canCompile,
  onEdit,
}: ReportCardRowProps): React.JSX.Element {
  const statusMeta = REPORT_CARD_STATUS_META[card.status];
  const avg = computeStudentAverage(card.subjects);
  const hasNote = Boolean(card.homeroomNote?.trim());

  return (
    <div className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground tabular-nums">
            {String(card.rollNumber ?? index + 1).padStart(2, "0")}.
          </span>
          <p className="truncate text-sm font-semibold text-foreground">{card.fullName}</p>
          <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
        </div>

        <p className="text-xs text-muted-foreground tabular-nums">
          Rata-rata <strong className="text-foreground">{avg ?? "—"}</strong> · S/I/A{" "}
          {card.sickDays ?? 0}/{card.permitDays ?? 0}/{card.absentDays ?? 0} ·{" "}
          {hasNote ? (
            <span>Catatan terisi</span>
          ) : (
            <span className="text-amber-600 dark:text-amber-400">Belum ada catatan wali</span>
          )}
        </p>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2">
        {canCompile && card.status !== "PUBLISHED" ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => { onEdit(card); }}
            className="h-9 flex-1 sm:h-8 sm:flex-none"
          >
            <FileEdit className="size-3.5" />
            <span>Catatan &amp; Nilai</span>
          </Button>
        ) : null}
        <Button
          size="sm"
          variant="outline"
          render={<Link href={`/app/report-cards/${periodId}/print/${card.id}`} />}
          className="h-9 flex-1 sm:h-8 sm:flex-none"
        >
          <Printer className="size-3.5" />
          <span>Lihat &amp; Cetak</span>
        </Button>
      </div>
    </div>
  );
}
