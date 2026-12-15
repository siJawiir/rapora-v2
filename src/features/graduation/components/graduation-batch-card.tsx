"use client";

import { CheckCircle2, Megaphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ListSearchInput, PaginationBar } from "@/components/ui/pagination-bar";
import { Scrollable } from "@/components/ui/scrollable";
import { StatusBadge, type StatusBadgeVariant } from "@/components/ui/status-badge";
import { GraduateCandidateRow } from "@/features/graduation/components/graduate-candidate-row";
import type { CandidateResultFilter } from "@/features/graduation/hooks/use-graduation-batches";
import type {
  GraduateRowItem,
  GraduationBatchItem,
} from "@/features/graduation/types/graduation.types";
import type { BatchStatus } from "@/generated/prisma/client";
import type { UseClientPaginationResult } from "@/hooks/use-client-pagination";
import { cn } from "@/lib/utils";

interface GraduationBatchCardProps {
  batch: GraduationBatchItem;
  docLabel: string;
  canManage: boolean;
  isPending: boolean;
  candidateFilter: CandidateResultFilter;
  onCandidateFilterChange: (next: CandidateResultFilter) => void;
  pagination: UseClientPaginationResult<GraduateRowItem>;
  onEditGraduate: (item: GraduateRowItem) => void;
  onRequestBatchStatus: (status: "FINALIZED" | "ANNOUNCED") => void;
}

function getBatchBadge(status: BatchStatus): {
  label: string;
  variant: StatusBadgeVariant;
} {
  switch (status) {
    case "FINALIZED":
      return { label: "Final", variant: "info" };
    case "ANNOUNCED":
      return { label: "Diumumkan", variant: "success" };
    case "CLOSED":
      return { label: "Ditutup", variant: "secondary" };
    default:
      return { label: "Draft", variant: "warning" };
  }
}

export function GraduationBatchCard({
  batch,
  docLabel,
  canManage,
  isPending,
  candidateFilter,
  onCandidateFilterChange,
  pagination,
  onEditGraduate,
  onRequestBatchStatus,
}: GraduationBatchCardProps): React.JSX.Element {
  const totalCount = batch.graduates.length;
  const graduatedCount = batch.graduates.filter((g) => g.result === "GRADUATED").length;
  const progressPercent = totalCount > 0 ? Math.round((graduatedCount / totalCount) * 100) : 0;
  const batchBadge = getBatchBadge(batch.status);

  const filterTabs: { id: CandidateResultFilter; label: string; count: number }[] = [
    { id: "ALL", label: "Semua", count: totalCount },
    { id: "GRADUATED", label: "Lulus", count: graduatedCount },
    { id: "OTHER", label: "Ditunda / Tidak", count: totalCount - graduatedCount },
  ];

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="space-y-3 border-b border-border/80 bg-muted/20 p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="truncate text-sm font-bold text-foreground sm:text-base">
                {batch.name}
              </h3>
              <StatusBadge
                status={batch.status.toLowerCase()}
                label={batchBadge.label}
                variant={batchBadge.variant}
              />
            </div>
            <p className="text-xs text-muted-foreground tabular-nums">
              {batch.graduationDate ? `Tgl Kelulusan ${batch.graduationDate} · ` : ""}
              {graduatedCount} dari {totalCount} kandidat lulus ({progressPercent}%)
            </p>
          </div>

          {canManage && (
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={isPending || batch.status !== "DRAFT"}
                onClick={() => {
                  onRequestBatchStatus("FINALIZED");
                }}
                className="gap-1.5 text-xs"
              >
                <CheckCircle2 className="size-3.5" />
                <span>Finalisasi Rapat</span>
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={isPending || batch.status === "ANNOUNCED"}
                onClick={() => {
                  onRequestBatchStatus("ANNOUNCED");
                }}
                className="gap-1.5 text-xs"
              >
                <Megaphone className="size-3.5" />
                <span>Umumkan Kelulusan</span>
              </Button>
            </div>
          )}
        </div>

        <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      <div className="flex flex-col gap-3 border-b border-border/70 p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <Scrollable orientation="horizontal" className="w-full sm:w-auto">
          <div className="flex items-center gap-1.5">
            {filterTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  onCandidateFilterChange(tab.id);
                }}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                  candidateFilter === tab.id
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                )}
              >
                <span>{tab.label}</span>
                <span className="text-[10px] opacity-80 tabular-nums">{tab.count}</span>
              </button>
            ))}
          </div>
        </Scrollable>

        <ListSearchInput
          value={pagination.search}
          onChange={pagination.setSearch}
          placeholder={`Cari nama, NIS, atau no. ${docLabel}...`}
          totalCount={pagination.totalItems}
        />
      </div>

      {pagination.paginatedItems.length === 0 ? (
        <div className="p-8 text-center text-sm text-muted-foreground">
          Tidak ada kandidat kelulusan yang cocok dengan pencarian atau filter.
        </div>
      ) : (
        <div className="divide-y divide-border/70">
          {pagination.paginatedItems.map((grad) => (
            <GraduateCandidateRow
              key={grad.id}
              batchId={batch.id}
              graduate={grad}
              docLabel={docLabel}
              canManage={canManage}
              onEdit={onEditGraduate}
            />
          ))}
        </div>
      )}

      <PaginationBar
        currentPage={pagination.page}
        pageSize={pagination.pageSize}
        totalItems={pagination.totalItems}
        totalPages={pagination.totalPages}
        onPageChange={pagination.setPage}
        onPageSizeChange={pagination.setPageSize}
      />
    </div>
  );
}
