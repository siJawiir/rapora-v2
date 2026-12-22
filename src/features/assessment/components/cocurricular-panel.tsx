"use client";

import { Plus, Sparkles } from "lucide-react";
import { useState } from "react";
import { EmptyState } from "@/components/feedback/empty-state";
import { ConfirmDialog } from "@/components/portal/confirm-dialog";
import { StickySaveBar } from "@/components/shared/sticky-save-bar";
import { Button } from "@/components/ui/button";
import { Scrollable } from "@/components/ui/scrollable";
import { CocurricularActivityDialog } from "@/features/assessment/components/cocurricular-activity-dialog";
import { CocurricularDetailHeader } from "@/features/assessment/components/cocurricular-detail-header";
import { CocurricularRatingTable } from "@/features/assessment/components/cocurricular-rating-table";
import { CocurricularSidebar } from "@/features/assessment/components/cocurricular-sidebar";
import { useCocurricularState } from "@/features/assessment/hooks/use-cocurricular-state";
import type {
  CocurricularActivityItem,
  CocurricularPageData,
} from "@/features/assessment/types/assessment.types";
import {
  STICKY_SIDEBAR_CLASS,
  STICKY_SIDEBAR_SCROLL_CLASS,
} from "@/features/assessment/utils/assessment-ux-helpers";
import { cn } from "@/lib/utils";

interface CocurricularPanelProps {
  data: CocurricularPageData;
  termId: string;
  isMadrasah: boolean;
  hasExplicitSelection: boolean;
  canManage: boolean;
  canWrite: boolean;
  onSelectActivity: (activityId: string) => void;
  onSelectClass: (classGroupId: string) => void;
}

export function CocurricularPanel({
  data,
  termId,
  isMadrasah,
  hasExplicitSelection,
  canManage,
  canWrite,
  onSelectActivity,
  onSelectClass,
}: CocurricularPanelProps): React.JSX.Element {
  const state = useCocurricularState(data);
  const [mobileShowDetail, setMobileShowDetail] = useState(hasExplicitSelection);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState<CocurricularActivityItem | null>(null);

  const openCreate = (): void => {
    setEditingActivity(null);
    setDialogOpen(true);
  };
  const openEdit = (activity: CocurricularActivityItem): void => {
    setEditingActivity(activity);
    setDialogOpen(true);
  };

  const active = data.activeActivity;

  return (
    <>
      {data.activities.length === 0 ? (
        <EmptyState
          icon={<Sparkles className="size-6" />}
          title="Belum ada kegiatan kokurikuler pada semester ini"
          description="Buat kegiatan kokurikuler 8 Dimensi Profil Lulusan (atau P5RA) lalu beri capaian BB/MB/BSH/BSB per siswa."
          action={
            canManage ? (
              <Button onClick={openCreate}>
                <Plus className="size-4" />
                <span>Buat Kegiatan Pertama</span>
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[272px_minmax(0,1fr)]">
          <div className={cn(STICKY_SIDEBAR_CLASS, mobileShowDetail ? "hidden lg:block" : "block")}>
            <Scrollable className={STICKY_SIDEBAR_SCROLL_CLASS}>
              <CocurricularSidebar
                activities={data.activities}
                activeId={active?.id ?? ""}
                canManage={canManage}
                onSelect={(id) => {
                  setMobileShowDetail(true);
                  onSelectActivity(id);
                }}
                onCreate={openCreate}
              />
            </Scrollable>
          </div>

          <div className={cn("min-w-0 space-y-3", mobileShowDetail ? "block" : "hidden lg:block")}>
            {active ? (
              <CocurricularDetailHeader
                activity={active}
                dimensionCount={state.activeDims.length}
                studentCount={data.students.length}
                classGroups={data.classGroups}
                activeClassId={data.activeClassGroup?.id ?? ""}
                canManage={canManage}
                onSelectClass={onSelectClass}
                onEdit={() => { openEdit(active); }}
                onDelete={() => { state.setDeleteOpen(true); }}
                onBackToList={() => { setMobileShowDetail(false); }}
              />
            ) : null}

            {active && data.students.length > 0 ? (
              <CocurricularRatingTable
                students={data.students}
                dimensions={state.activeDims}
                draft={state.draft}
                canWrite={canWrite}
                onRate={state.handleRate}
              />
            ) : (
              <EmptyState
                icon={<Sparkles className="size-5" />}
                title="Belum ada siswa aktif pada rombel terpilih"
                description="Pilih rombel lain di kanan atas untuk mengisi penilaian kokurikuler."
              />
            )}

            <StickySaveBar
              dirtyCount={canWrite ? state.dirtyCount : 0}
              label={`${state.dirtyCount} penilaian dimensi berubah`}
              isSaving={state.isSaving}
              saveLabel="Simpan Penilaian"
              onSave={state.handleSave}
              onReset={state.handleReset}
            />
          </div>
        </div>
      )}

      <CocurricularActivityDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        termId={termId}
        classGroups={data.classGroups}
        dimensions={data.dimensions}
        isMadrasah={isMadrasah}
        editing={editingActivity}
      />
      <ConfirmDialog
        open={state.deleteOpen}
        onOpenChange={state.setDeleteOpen}
        title="Hapus Kegiatan Kokurikuler?"
        description="Kegiatan beserta seluruh penilaian dimensinya akan dihapus."
        confirmLabel="Hapus Kegiatan"
        isLoading={state.isDeleting}
        onConfirm={state.handleConfirmDelete}
      />
    </>
  );
}
