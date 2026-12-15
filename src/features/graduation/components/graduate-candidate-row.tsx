"use client";

import { Pencil, Printer } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StatusBadge, type StatusBadgeVariant } from "@/components/ui/status-badge";
import type { GraduateRowItem } from "@/features/graduation/types/graduation.types";
import type { GraduationResult } from "@/generated/prisma/client";

interface GraduateCandidateRowProps {
  batchId: string;
  graduate: GraduateRowItem;
  docLabel: string;
  canManage: boolean;
  onEdit: (item: GraduateRowItem) => void;
}

function getResultBadge(result: GraduationResult): {
  label: string;
  variant: StatusBadgeVariant;
} {
  switch (result) {
    case "GRADUATED":
      return { label: "Lulus", variant: "success" };
    case "DEFERRED":
      return { label: "Ditunda", variant: "warning" };
    default:
      return { label: "Tidak Lulus", variant: "danger" };
  }
}

export function GraduateCandidateRow({
  batchId,
  graduate,
  docLabel,
  canManage,
  onEdit,
}: GraduateCandidateRowProps): React.JSX.Element {
  const resBadge = getResultBadge(graduate.result);

  return (
    <div className="flex flex-col gap-2.5 px-3.5 py-3 transition-colors hover:bg-muted/30 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="truncate text-sm font-semibold text-foreground">
            {graduate.fullName}
          </span>
          <StatusBadge
            label={resBadge.label}
            variant={resBadge.variant}
            className="text-[11px]"
          />
          {graduate.sklNumber && (
            <Badge variant="outline" className="font-mono text-[10px]">
              {graduate.sklNumber}
            </Badge>
          )}
        </div>
        <p className="text-[11px] text-muted-foreground tabular-nums">
          {graduate.className ?? "—"} · NIS {graduate.nis ?? "—"}
          {graduate.finalAverage !== null ? ` · Rata-rata ${graduate.finalAverage}` : ""}
          {graduate.nextSchool ? ` · Lanjut: ${graduate.nextSchool}` : ""}
        </p>
      </div>

      <div className="flex items-center gap-2 sm:shrink-0">
        {canManage && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => {
              onEdit(graduate);
            }}
            className="h-8 gap-1.5 px-2.5 text-xs"
          >
            <Pencil className="size-3.5" />
            <span>Edit</span>
          </Button>
        )}
        <Button
          size="sm"
          variant="outline"
          className="h-8 gap-1.5 px-2.5 text-xs"
          render={<Link href={`/app/graduation/${batchId}/print/${graduate.id}`} />}
        >
          <Printer className="size-3.5" />
          <span>Cetak {docLabel}</span>
        </Button>
      </div>
    </div>
  );
}
