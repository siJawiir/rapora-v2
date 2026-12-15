"use client";

import { ConfirmDialog } from "@/components/portal/confirm-dialog";
import { Scrollable } from "@/components/ui/scrollable";
import { AlumniDirectoryCard } from "@/features/graduation/components/alumni-directory-card";
import { AlumniEditDialog } from "@/features/graduation/components/alumni-edit-dialog";
import { CreateBatchDialog } from "@/features/graduation/components/create-batch-dialog";
import { GraduateEditDialog } from "@/features/graduation/components/graduate-edit-dialog";
import { GraduationBatchCard } from "@/features/graduation/components/graduation-batch-card";
import { GraduationPanelToolbar } from "@/features/graduation/components/graduation-panel-toolbar";
import { useGraduationBatches } from "@/features/graduation/hooks/use-graduation-batches";
import type {
  AlumniRowItem,
  ClassGroupOption,
  GraduationBatchItem,
} from "@/features/graduation/types/graduation.types";
import { cn } from "@/lib/utils";

interface GraduationPanelProps {
  academicYearId: string;
  academicYearName: string;
  isEarlyChildhood: boolean;
  finalClasses: ClassGroupOption[];
  batches: GraduationBatchItem[];
  alumniRows: AlumniRowItem[];
  canManage: boolean;
}

export function GraduationPanel({
  academicYearId,
  academicYearName,
  isEarlyChildhood,
  finalClasses,
  batches,
  alumniRows,
  canManage,
}: GraduationPanelProps): React.JSX.Element {
  const state = useGraduationBatches({ batches, alumniRows });
  const docLabel = isEarlyChildhood ? "STTB" : "SKL";
  const finalStudentsCount = finalClasses.reduce((sum, c) => sum + c.studentCount, 0);
  const isAnnounce = state.pendingStatusAction?.status === "ANNOUNCED";
  const pendingName = state.pendingStatusAction?.batchName ?? "";

  return (
    <div className="space-y-4">
      <GraduationPanelToolbar
        subView={state.subView}
        onSubViewChange={state.setSubView}
        batchesCount={batches.length}
        alumniCount={alumniRows.length}
        canManage={canManage}
        canCreateBatch={Boolean(academicYearId) && finalClasses.length > 0}
        onCreateBatch={() => { state.setCreateBatchOpen(true); }}
      />

      {state.subView === "batches" && (
        <div className="space-y-3">
          {batches.length > 1 && (
            <Scrollable orientation="horizontal" className="w-full">
              <div className="flex items-center gap-1.5">
                {batches.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => { state.setSelectedBatchId(b.id); }}
                    className={cn(
                      "shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                      b.id === state.selectedBatchId
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                    )}
                  >
                    {b.name}
                  </button>
                ))}
              </div>
            </Scrollable>
          )}

          {state.activeBatch ? (
            <GraduationBatchCard
              batch={state.activeBatch}
              docLabel={docLabel}
              canManage={canManage}
              isPending={state.action.isPending}
              candidateFilter={state.candidateFilter}
              onCandidateFilterChange={state.setCandidateFilter}
              pagination={state.candidatePagination}
              onEditGraduate={state.setEditingGraduate}
              onRequestBatchStatus={(status) => {
                if (!state.activeBatch) return;
                state.setPendingStatusAction({
                  batchId: state.activeBatch.id,
                  batchName: state.activeBatch.name,
                  status,
                });
              }}
            />
          ) : (
            <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
              Belum ada batch kelulusan. Klik &ldquo;Buat Batch Kelulusan&rdquo; untuk menarik{" "}
              {finalStudentsCount} siswa tingkat akhir.
            </div>
          )}
        </div>
      )}

      {state.subView === "alumni" && (
        <AlumniDirectoryCard
          pagination={state.alumniPagination}
          totalAlumniCount={alumniRows.length}
          canManage={canManage}
          onEditAlumni={state.setEditingAlumni}
        />
      )}

      <CreateBatchDialog
        open={state.createBatchOpen}
        onOpenChange={state.setCreateBatchOpen}
        academicYearId={academicYearId}
        academicYearName={academicYearName}
        finalStudentsCount={finalStudentsCount}
      />

      <GraduateEditDialog
        graduate={state.editingGraduate}
        docLabel={docLabel}
        onClose={() => { state.setEditingGraduate(null); }}
      />

      <AlumniEditDialog
        alumni={state.editingAlumni}
        onClose={() => { state.setEditingAlumni(null); }}
      />

      <ConfirmDialog
        open={Boolean(state.pendingStatusAction)}
        onOpenChange={(open) => {
          if (!open) state.setPendingStatusAction(null);
        }}
        title={isAnnounce ? "Umumkan Kelulusan Resmi?" : "Finalisasi Batch Kelulusan?"}
        description={
          isAnnounce
            ? `Batch "${pendingName}" akan diumumkan. Status siswa yang lulus berubah menjadi GRADUATED dan profil alumni terbentuk otomatis.`
            : `Batch "${pendingName}" akan dikunci sebagai hasil rapat kelulusan.`
        }
        confirmLabel={isAnnounce ? "Ya, Umumkan" : "Ya, Finalisasi"}
        isLoading={state.action.isPending}
        onConfirm={state.handleConfirmBatchStatus}
      />
    </div>
  );
}
