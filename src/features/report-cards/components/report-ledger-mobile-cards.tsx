"use client";

import { ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import type { ReportLedgerSubjectCol } from "@/features/report-cards/components/report-ledger-head";
import type { ReportCardItem } from "@/features/report-cards/types/report-card.types";
import { computeStudentAverage } from "@/features/report-cards/utils/report-card-helpers";

interface ReportLedgerMobileCardsProps {
  cards: ReportCardItem[];
  subjectCols: ReportLedgerSubjectCol[];
}

export function ReportLedgerMobileCards({
  cards,
  subjectCols,
}: ReportLedgerMobileCardsProps): React.JSX.Element {
  const [expandedId, setExpandedId] = useState<string>("");

  return (
    <div className="space-y-2.5 md:hidden">
      {cards.map((card, idx) => {
        const avg = computeStudentAverage(card.subjects);
        const isOpen = expandedId === card.id;
        const bySubject = new Map(card.subjects.map((s) => [s.subjectId, s]));

        return (
          <Card key={card.id} className="overflow-hidden">
            <button
              type="button"
              onClick={() => { setExpandedId(isOpen ? "" : card.id); }}
              className="flex w-full items-center justify-between gap-2 p-3.5 text-left"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">
                  {String(card.rollNumber ?? idx + 1).padStart(2, "0")}. {card.fullName}
                </p>
                <p className="text-xs text-muted-foreground tabular-nums">
                  Rata-rata <strong className="text-foreground">{avg ?? "—"}</strong> · S/I/A{" "}
                  {card.sickDays ?? 0}/{card.permitDays ?? 0}/{card.absentDays ?? 0}
                </p>
              </div>
              {isOpen ? (
                <ChevronUp className="size-4 shrink-0 text-muted-foreground" />
              ) : (
                <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
              )}
            </button>

            {isOpen ? (
              <div className="divide-y divide-border/70 border-t border-border bg-muted/20 px-3.5 py-1.5">
                {subjectCols.map((col) => {
                  const sub = bySubject.get(col.id);
                  const val =
                    sub?.finalScore ??
                    (sub?.knowledgeScore !== null && sub?.knowledgeScore !== undefined
                      ? `${sub.knowledgeScore}/${sub.skillScore ?? "-"}`
                      : "—");
                  return (
                    <div key={col.id} className="flex items-center justify-between py-1.5 text-xs">
                      <span className="truncate text-muted-foreground">{col.name}</span>
                      <span className="ml-2 font-semibold text-foreground tabular-nums">{val}</span>
                    </div>
                  );
                })}
              </div>
            ) : null}
          </Card>
        );
      })}
    </div>
  );
}
