"use client";

import { AlertTriangle, Lock, Pencil } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import type { PromotionRowItem } from "@/features/graduation/types/graduation.types";

interface PromotionStudentRowProps {
  row: PromotionRowItem;
  canFinalize: boolean;
  onEdit: (row: PromotionRowItem) => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? "S";
  const second = parts[1]?.[0] ?? "";
  return `${first}${second}`.toUpperCase();
}

function getDecisionBadgeProps(row: PromotionRowItem): {
  status: string;
  label: string;
  variant: "success" | "danger" | "secondary";
} {
  const effective = row.decision ?? row.proposed;
  if (effective === "RETAINED") {
    return { status: "withdrawn", label: "Tinggal Kelas", variant: "danger" };
  }
  if (effective === "PROMOTED") {
    const suffix = row.toGradeLevelName ? ` → ${row.toGradeLevelName}` : "";
    return { status: "approved", label: `Naik Kelas${suffix}`, variant: "success" };
  }
  return { status: "draft", label: "Belum Diusulkan", variant: "secondary" };
}

export function PromotionStudentRow({
  row,
  canFinalize,
  onEdit,
}: PromotionStudentRowProps): React.JSX.Element {
  const isFinalized = row.status === "FINALIZED";
  const canEdit = Boolean(row.decisionId) && (!isFinalized || canFinalize);
  const badgeProps = getDecisionBadgeProps(row);

  return (
    <div className="flex flex-col gap-2.5 px-3.5 py-3 transition-colors hover:bg-muted/30 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
          {getInitials(row.fullName)}
        </div>
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="truncate text-sm font-semibold text-foreground">
              {row.fullName}
            </span>
            {row.needsDiscussion && (
              <Badge variant="warning" className="gap-1 px-1.5 py-0 text-[10px]">
                <AlertTriangle className="size-2.5" />
                <span>Perlu Pembahasan</span>
              </Badge>
            )}
            {isFinalized && (
              <Badge variant="secondary" className="gap-1 px-1.5 py-0 text-[10px]">
                <Lock className="size-2.5" />
                <span>Final</span>
              </Badge>
            )}
          </div>

          <p className="text-[11px] text-muted-foreground tabular-nums">
            NIS {row.nis ?? "—"} · Hadir{" "}
            {row.attendancePercent !== null ? `${row.attendancePercent}%` : "—"} · Rata-rata{" "}
            {row.averageScore !== null ? row.averageScore.toFixed(1) : "—"}
          </p>

          {(row.discussionReasons.length > 0 || row.note) && (
            <p className="text-[11px] text-amber-700 dark:text-amber-400">
              {row.note ? `Catatan: ${row.note}` : row.discussionReasons.join(" · ")}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 pl-12 sm:shrink-0 sm:justify-end sm:pl-0">
        <StatusBadge
          status={badgeProps.status}
          label={badgeProps.label}
          variant={badgeProps.variant}
          className="text-[11px]"
        />
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={!canEdit}
          onClick={() => {
            onEdit(row);
          }}
          className="h-8 gap-1.5 px-2.5 text-xs"
        >
          <Pencil className="size-3.5" />
          <span>Ubah</span>
        </Button>
      </div>
    </div>
  );
}
