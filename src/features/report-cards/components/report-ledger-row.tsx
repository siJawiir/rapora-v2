"use client";

import { TableCell, TableRow } from "@/components/ui/table";
import type { ReportCardItem } from "@/features/report-cards/types/report-card.types";
import { computeStudentAverage } from "@/features/report-cards/utils/report-card-helpers";

interface ReportLedgerRowProps {
  card: ReportCardItem;
  index: number;
  subjectIds: readonly string[];
}

export function ReportLedgerRow({
  card,
  index,
  subjectIds,
}: ReportLedgerRowProps): React.JSX.Element {
  const bySubject = new Map(card.subjects.map((s) => [s.subjectId, s]));
  const avg = computeStudentAverage(card.subjects);

  return (
    <TableRow>
      <TableCell className="text-xs text-muted-foreground tabular-nums">
        {card.rollNumber ?? index + 1}
      </TableCell>
      <TableCell className="sticky left-0 z-10 min-w-48 bg-card font-medium text-foreground shadow-[2px_0_4px_-2px_rgba(0,0,0,0.08)]">
        {card.fullName}
      </TableCell>
      {subjectIds.map((subId) => {
        const sub = bySubject.get(subId);
        let text = "—";
        if (sub?.finalScore !== null && sub?.finalScore !== undefined) {
          text = String(sub.finalScore);
        } else if (sub && (sub.knowledgeScore !== null || sub.skillScore !== null)) {
          text = `${sub.knowledgeScore ?? "-"}/${sub.skillScore ?? "-"}`;
        }
        return (
          <TableCell key={subId} className="text-right tabular-nums">
            {text}
          </TableCell>
        );
      })}
      <TableCell className="text-right font-semibold text-foreground tabular-nums">
        {avg ?? "—"}
      </TableCell>
      <TableCell className="text-right text-xs text-muted-foreground tabular-nums">
        {card.sickDays ?? 0}/{card.permitDays ?? 0}/{card.absentDays ?? 0}
      </TableCell>
    </TableRow>
  );
}
