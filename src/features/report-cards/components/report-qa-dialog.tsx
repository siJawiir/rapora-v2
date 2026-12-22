"use client";

import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, CheckCircle2, Pencil, RefreshCw, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { BaseDialog } from "@/components/ui/base-dialog";
import { Button } from "@/components/ui/button";
import { Scrollable } from "@/components/ui/scrollable";
import { runReportCardsQaAction } from "@/features/report-cards/actions/report-qa.actions";
import type { ReportCardItem } from "@/features/report-cards/types/report-card.types";
import type { ReportQaAuditResult } from "@/features/report-cards/utils/report-qa-helpers";

interface ReportQaDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  cards: ReportCardItem[];
  onEditStudentCard: (card: ReportCardItem) => void;
}

export function ReportQaDialog({
  open,
  onOpenChange,
  cards,
  onEditStudentCard,
}: ReportQaDialogProps): React.JSX.Element {
  const reportCardIds = cards.map((c) => c.id);
  const { data: audit, isFetching, isError, refetch } = useQuery<ReportQaAuditResult>({
    queryKey: ["report-cards", "qa", ...reportCardIds],
    enabled: open && reportCardIds.length > 0,
    staleTime: 60_000,
    queryFn: async () => {
      const res = await runReportCardsQaAction({ reportCardIds });
      if (res.serverError || !res.data) {
        throw new Error(res.serverError ?? "Gagal menjalankan QA Check rapor.");
      }
      return res.data;
    },
  });

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title="AI Quality Assurance (QA) Rapor"
      description="Memeriksa kelengkapan deskripsi, duplikasi kalimat, dan konsistensi nama siswa sebelum persetujuan."
      size="lg"
    >
      <div className="space-y-4 pt-3 text-xs">
        {isError ? (
          <div className="flex items-center justify-between gap-3 rounded-3xl border border-rose-500/30 bg-rose-500/10 p-4 text-rose-700 dark:text-rose-300">
            <span>Gagal menjalankan QA Check rapor.</span>
            <Button type="button" size="sm" variant="outline" onClick={() => { void refetch(); }}>
              <RefreshCw className="size-3.5" />
              <span>Coba Lagi</span>
            </Button>
          </div>
        ) : null}

        {isFetching || !audit ? (
          <div className="flex items-center justify-center gap-2 rounded-3xl border border-border bg-muted/20 p-8 text-muted-foreground">
            <Sparkles className="size-4 animate-pulse text-primary" />
            <span>Menganalisis {cards.length} rapor rombel...</span>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-border bg-muted/25 p-4">
              <div>
                <p className="text-sm font-bold text-foreground">
                  Kesiapan Rombel: {audit.readinessPercent}%
                </p>
                <p className="text-muted-foreground">
                  {audit.readyCount} dari {audit.totalChecked} rapor bebas temuan kritis.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={audit.usedAi ? "info" : "secondary"}>
                  {audit.usedAi ? "DeepSeek QA + Aturan" : "Audit Deterministik"}
                </Badge>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={isFetching}
                  onClick={() => { void refetch(); }}
                >
                  <RefreshCw className="size-3.5" />
                  <span>Jalankan Ulang QA</span>
                </Button>
              </div>
            </div>

            {audit.aiSummary ? (
              <p className="rounded-3xl border border-primary/20 bg-primary/5 p-3.5 leading-relaxed text-foreground">
                {audit.aiSummary}
              </p>
            ) : null}

            {audit.issues.length === 0 ? (
              <div className="flex items-center gap-2 rounded-3xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-emerald-800 dark:text-emerald-300">
                <CheckCircle2 className="size-5 shrink-0" />
                <span>Seluruh narasi &amp; kelengkapan rapor rombel sudah rapi dan siap diajukan.</span>
              </div>
            ) : (
              <Scrollable className="max-h-72 pr-1">
                <div className="space-y-2">
                  {audit.issues.map((issue, idx) => {
                    const targetCard = cards.find((c) => c.id === issue.reportCardId);
                    return (
                      <div
                        key={`${issue.reportCardId}-${issue.category}-${idx}`}
                        className="flex flex-col gap-2 rounded-3xl border border-border bg-background p-3.5 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <AlertTriangle className="size-3.5 text-amber-600" />
                            <span className="font-semibold text-foreground">{issue.studentName}</span>
                            <Badge variant={issue.severity === "HIGH" ? "danger" : "warning"}>
                              {issue.severity}
                            </Badge>
                          </div>
                          <p className="text-muted-foreground">{issue.message}</p>
                        </div>
                        {targetCard ? (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              onOpenChange(false);
                              onEditStudentCard(targetCard);
                            }}
                          >
                            <Pencil className="size-3" />
                            <span>Buka Editor</span>
                          </Button>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              </Scrollable>
            )}
          </>
        )}
      </div>
    </BaseDialog>
  );
}
