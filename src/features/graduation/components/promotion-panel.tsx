"use client";

import { CheckCircle2, Sparkles } from "lucide-react";
import { ConfirmDialog } from "@/components/portal/confirm-dialog";
import { Button } from "@/components/ui/button";
import { PaginationBar } from "@/components/ui/pagination-bar";
import { PromotionClassRail } from "@/features/graduation/components/promotion-class-rail";
import { PromotionEditDialog } from "@/features/graduation/components/promotion-edit-dialog";
import { PromotionFilterBar } from "@/features/graduation/components/promotion-filter-bar";
import { PromotionStudentRow } from "@/features/graduation/components/promotion-student-row";
import { usePromotionWorkspace } from "@/features/graduation/hooks/use-promotion-workspace";
import type {
  ClassGroupOption,
  GradeLevelOption,
  PromotionRowItem,
} from "@/features/graduation/types/graduation.types";

interface PromotionPanelProps {
  academicYearId: string;
  nonFinalClasses: ClassGroupOption[];
  selectedClassId: string | null;
  gradeLevels: GradeLevelOption[];
  rows: PromotionRowItem[];
  canFinalize: boolean;
  onSelectClass: (classId: string) => void;
}

export function PromotionPanel({
  academicYearId,
  nonFinalClasses,
  selectedClassId,
  gradeLevels,
  rows,
  canFinalize,
  onSelectClass,
}: PromotionPanelProps): React.JSX.Element {
  const {
    filter,
    setFilter,
    counts,
    pagination,
    editingRow,
    setEditingRow,
    confirmFinalizeOpen,
    setConfirmFinalizeOpen,
    hasProposals,
    allFinalized,
    action,
    handleGenerate,
    handleFinalize,
  } = usePromotionWorkspace({ academicYearId, selectedClassId, rows });

  if (nonFinalClasses.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
        Tidak ada rombel non-tingkat akhir pada tahun ajaran ini.
      </div>
    );
  }

  const activeClass = nonFinalClasses.find((c) => c.id === selectedClassId);

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[260px_minmax(0,1fr)]">
      <PromotionClassRail
        classes={nonFinalClasses}
        selectedClassId={selectedClassId}
        onSelectClass={onSelectClass}
      />

      <div className="min-w-0 overflow-hidden rounded-xl border border-border bg-card">
        <div className="flex flex-col gap-3 border-b border-border/80 bg-muted/20 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h2 className="truncate text-sm font-bold text-foreground sm:text-base">
              {activeClass?.name ?? "Rombel"}
            </h2>
            <p className="text-xs text-muted-foreground">
              {activeClass?.gradeLevelName}
              {activeClass?.homeroomStaffName
                ? ` · Wali Kelas: ${activeClass.homeroomStaffName}`
                : ""}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!selectedClassId || action.isKeyPending("generate") || allFinalized}
              onClick={handleGenerate}
              className="gap-1.5 text-xs"
            >
              <Sparkles className="size-3.5" />
              <span>{hasProposals ? "Perbarui Usulan" : "Buat Usulan"}</span>
            </Button>
            {canFinalize && (
              <Button
                type="button"
                size="sm"
                disabled={!hasProposals || allFinalized || action.isKeyPending("finalize")}
                onClick={() => {
                  setConfirmFinalizeOpen(true);
                }}
                className="gap-1.5 text-xs"
              >
                <CheckCircle2 className="size-3.5" />
                <span>{allFinalized ? "Sudah Final" : "Finalisasi Rapat"}</span>
              </Button>
            )}
          </div>
        </div>

        <PromotionFilterBar
          filter={filter}
          onFilterChange={setFilter}
          counts={counts}
          search={pagination.search}
          onSearchChange={pagination.setSearch}
          totalItems={pagination.totalItems}
        />

        {pagination.paginatedItems.length === 0 ? (
          <div className="p-8 text-center text-sm text-muted-foreground">
            {rows.length === 0
              ? "Belum ada siswa terdaftar di rombel ini."
              : "Tidak ada siswa yang sesuai dengan pencarian atau filter."}
          </div>
        ) : (
          <div className="divide-y divide-border/70">
            {pagination.paginatedItems.map((row) => (
              <PromotionStudentRow
                key={row.studentId}
                row={row}
                canFinalize={canFinalize}
                onEdit={setEditingRow}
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

      <PromotionEditDialog
        row={editingRow}
        gradeLevels={gradeLevels}
        onClose={() => {
          setEditingRow(null);
        }}
      />

      <ConfirmDialog
        open={confirmFinalizeOpen}
        onOpenChange={setConfirmFinalizeOpen}
        title="Finalisasi Rapat Kenaikan Kelas?"
        description="Keputusan naik/tinggal kelas seluruh siswa pada rombel ini akan dikunci dan otomatis disinkronkan ke rapor semester akhir."
        confirmLabel="Ya, Finalisasi"
        isLoading={action.isKeyPending("finalize")}
        onConfirm={handleFinalize}
      />
    </div>
  );
}
