"use client";

import { AlertTriangle, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StatusBadge, type StatusBadgeVariant } from "@/components/ui/status-badge";
import type { EwsInsightItem } from "@/features/analytics/types/analytics.types";
import {
  getInsightStatusLabel,
  getSeverityLabel,
} from "@/features/analytics/utils/ews-engine";
import type { InsightStatus, Severity } from "@/generated/prisma/client";
import { cn } from "@/lib/utils";

interface EwsInsightRowProps {
  insight: EwsInsightItem;
  onInspect: (id: string) => void;
}

function getSeverityVariant(severity: Severity): "danger" | "warning" | "secondary" {
  if (severity === "HIGH") return "danger";
  if (severity === "MEDIUM") return "warning";
  return "secondary";
}

function getStatusVariant(status: InsightStatus): StatusBadgeVariant {
  switch (status) {
    case "RESOLVED":
      return "success";
    case "ACKNOWLEDGED":
      return "info";
    case "DISMISSED":
      return "secondary";
    default:
      return "warning";
  }
}

export function EwsInsightRow({
  insight,
  onInspect,
}: EwsInsightRowProps): React.JSX.Element {
  return (
    <div className="flex flex-col gap-2.5 px-3.5 py-3 transition-colors hover:bg-muted/30 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <div
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-full",
            insight.severity === "HIGH"
              ? "bg-rose-500/15 text-rose-600"
              : "bg-amber-500/15 text-amber-600"
          )}
        >
          <AlertTriangle className="size-4" />
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="truncate text-sm font-semibold text-foreground">
              {insight.studentName}
            </span>
            <Badge variant="outline" className="text-[10px]">
              {insight.className}
            </Badge>
            <Badge variant={getSeverityVariant(insight.severity)} className="text-[10px] tabular-nums">
              {getSeverityLabel(insight.severity)} · Skor {insight.riskScore}
            </Badge>
          </div>
          <p className="line-clamp-2 text-xs text-muted-foreground">{insight.explanation}</p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 pl-12 sm:shrink-0 sm:justify-end sm:pl-0">
        <StatusBadge
          label={getInsightStatusLabel(insight.status)}
          variant={getStatusVariant(insight.status)}
          className="text-[11px]"
        />
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => {
            onInspect(insight.id);
          }}
          className="h-8 gap-1 px-2.5 text-xs"
        >
          <span>Detail</span>
          <ChevronRight className="size-3.5" />
        </Button>
      </div>
    </div>
  );
}
