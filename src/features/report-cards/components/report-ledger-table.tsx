"use client";

import { Download, FileSpreadsheet } from "lucide-react";
import { EmptyState } from "@/components/feedback/empty-state";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Scrollable } from "@/components/ui/scrollable";
import { Table, TableBody } from "@/components/ui/table";
import { ReportLedgerHead } from "@/features/report-cards/components/report-ledger-head";
import { ReportLedgerMobileCards } from "@/features/report-cards/components/report-ledger-mobile-cards";
import { ReportLedgerRow } from "@/features/report-cards/components/report-ledger-row";
import type { ReportCardItem } from "@/features/report-cards/types/report-card.types";
import { buildLedgerCsv } from "@/features/report-cards/utils/report-card-helpers";

interface ReportLedgerTableProps {
  className: string;
  periodName: string;
  cards: ReportCardItem[];
}

export function ReportLedgerTable({
  className,
  periodName,
  cards,
}: ReportLedgerTableProps): React.JSX.Element {
  if (cards.length === 0) {
    return (
      <EmptyState
        icon={<FileSpreadsheet className="size-6" />}
        title="Belum ada leger nilai untuk ditampilkan"
        description="Tarik nilai kelas terlebih dahulu pada tab Daftar Rapor."
      />
    );
  }

  const subjectCols = Array.from(
    new Map(
      cards
        .flatMap((c) => c.subjects)
        .map((s) => [
          s.subjectId,
          { id: s.subjectId, code: s.subjectCode, name: s.subjectName, order: s.reportOrder },
        ])
    ).values()
  ).sort((a, b) => a.order - b.order);

  const subjectIds = subjectCols.map((s) => s.id);

  function handleExportCsv(): void {
    const csv = buildLedgerCsv(className, periodName, subjectCols, cards);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `leger-${className}-${periodName}.csv`.replaceAll(/\s+/g, "-").toLowerCase();
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">
          Rekap nilai seluruh mapel rombel <strong>{className}</strong> ({cards.length} siswa)
        </p>
        <Button type="button" size="sm" variant="outline" onClick={handleExportCsv} className="h-9 sm:h-8">
          <Download className="size-3.5" />
          <span>Unduh Excel (CSV)</span>
        </Button>
      </div>

      <ReportLedgerMobileCards cards={cards} subjectCols={subjectCols} />

      <Card padding="none" className="hidden overflow-hidden md:block">
        <Scrollable orientation="horizontal">
          <Table>
            <ReportLedgerHead subjectCols={subjectCols} />
            <TableBody>
              {cards.map((card, idx) => (
                <ReportLedgerRow
                  key={card.id}
                  card={card}
                  index={idx}
                  subjectIds={subjectIds}
                />
              ))}
            </TableBody>
          </Table>
        </Scrollable>
      </Card>
    </div>
  );
}
