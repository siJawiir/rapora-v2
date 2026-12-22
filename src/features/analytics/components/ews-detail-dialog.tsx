"use client";

import { CheckCircle2, EyeOff, ShieldAlert, UserCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { BaseDialog } from "@/components/ui/base-dialog";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { updateInsightStatusAction } from "@/features/analytics/actions/analytics.actions";
import { useAnalyticsAction } from "@/features/analytics/hooks/use-analytics-action";
import type { EwsInsightItem } from "@/features/analytics/types/analytics.types";
import {
  getInsightStatusLabel,
  getSeverityLabel,
} from "@/features/analytics/utils/ews-engine";
import type { InsightStatus } from "@/generated/prisma/client";

interface EwsDetailDialogProps {
  insight: EwsInsightItem | null;
  onClose: () => void;
}

export function EwsDetailDialog({
  insight,
  onClose,
}: EwsDetailDialogProps): React.JSX.Element {
  const { isPending, run } = useAnalyticsAction();

  function handleTransition(nextStatus: InsightStatus): void {
    if (!insight) return;
    run(
      `ews-status-${nextStatus}`,
      () => updateInsightStatusAction({ insightId: insight.id, status: nextStatus }),
      {
        successMessage: `Status EWS diubah menjadi ${getInsightStatusLabel(nextStatus)}.`,
        errorFallback: "Gagal memperbarui status EWS.",
        onSuccess: onClose,
      }
    );
  }

  return (
    <BaseDialog
      open={Boolean(insight)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={insight ? `Detail EWS · ${insight.studentName}` : "Detail Early Warning"}
      description={
        insight ? `Rombel ${insight.className} · Dicatat ${insight.createdAt}` : undefined
      }
      headerRight={
        insight ? (
          <StatusBadge label={getInsightStatusLabel(insight.status)} variant="warning" />
        ) : null
      }
      size="md"
    >
      {insight && (
        <div className="space-y-4 pt-3 text-xs">
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-amber-900 dark:text-amber-200">
            <ShieldAlert className="mt-0.5 size-4 shrink-0" />
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-bold">{insight.title}</span>
                <Badge
                  variant={insight.severity === "HIGH" ? "danger" : "warning"}
                  className="text-[10px]"
                >
                  {getSeverityLabel(insight.severity)} · {insight.riskScore}/100
                </Badge>
              </div>
              <p className="leading-relaxed">{insight.explanation}</p>
            </div>
          </div>

          {insight.factors.length > 0 && (
            <div className="space-y-1.5">
              <p className="font-semibold text-foreground">Indikator Terdeteksi</p>
              <ul className="list-disc space-y-1 pl-4 text-muted-foreground">
                {insight.factors.map((f, idx) => (
                  <li key={`${f}-${idx}`}>{f}</li>
                ))}
              </ul>
            </div>
          )}

          {insight.recommendations.length > 0 && (
            <div className="space-y-1.5 rounded-xl border border-border bg-muted/20 p-3">
              <p className="font-semibold text-foreground">Saran Langkah Pendampingan</p>
              <ul className="list-disc space-y-1 pl-4 text-muted-foreground">
                {insight.recommendations.map((rec, idx) => (
                  <li key={`${rec}-${idx}`}>{rec}</li>
                ))}
              </ul>
            </div>
          )}

          <p className="text-[11px] text-muted-foreground">
            Catatan ini bersifat internal staf/wali kelas dan tidak pernah ditampilkan ke portal
            orang tua.
          </p>

          <div className="flex flex-wrap gap-2 border-t border-border pt-3">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={isPending || insight.status === "ACKNOWLEDGED"}
              onClick={() => { handleTransition("ACKNOWLEDGED"); }}
              className="flex-1 gap-1.5 text-xs"
            >
              <UserCheck className="size-3.5" />
              <span>Sedang Ditangani</span>
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={isPending || insight.status === "RESOLVED"}
              onClick={() => { handleTransition("RESOLVED"); }}
              className="flex-1 gap-1.5 text-xs"
            >
              <CheckCircle2 className="size-3.5" />
              <span>Tandai Selesai</span>
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              disabled={isPending || insight.status === "DISMISSED"}
              onClick={() => { handleTransition("DISMISSED"); }}
              className="gap-1 text-xs text-muted-foreground"
            >
              <EyeOff className="size-3.5" />
              <span>Abaikan</span>
            </Button>
          </div>
        </div>
      )}
    </BaseDialog>
  );
}
