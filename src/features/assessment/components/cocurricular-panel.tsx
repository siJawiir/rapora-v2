"use client";

import { Plus, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { EmptyState } from "@/components/feedback/empty-state";
import { ConfirmDialog } from "@/components/portal/confirm-dialog";
import { StickySaveBar } from "@/components/shared/sticky-save-bar";
import { Button } from "@/components/ui/button";
import { Scrollable } from "@/components/ui/scrollable";
import {
  deleteCocurricularActivityAction,
  saveCocurricularAssessmentsAction,
} from "@/features/assessment/actions/cocurricular.actions";
import { CocurricularActivityDialog } from "@/features/assessment/components/cocurricular-activity-dialog";
import { CocurricularDetailHeader } from "@/features/assessment/components/cocurricular-detail-header";
import { CocurricularRatingTable } from "@/features/assessment/components/cocurricular-rating-table";
import { CocurricularSidebar } from "@/features/assessment/components/cocurricular-sidebar";
import type {
  CocurricularPageData,
  ProfileDimensionOption,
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

type RatingDraft = Partial<Record<string, Partial<Record<string, string>>>>;

function buildInitialRatings(data: CocurricularPageData): RatingDraft {
  const map: RatingDraft = {};
  for (const st of data.students) {
    map[st.studentId] = { ...st.ratingsByDimension };
  }
  return map;
}

function countChangedRatings(
  data: CocurricularPageData,
  dims: readonly ProfileDimensionOption[],
  draft: RatingDraft
): number {
  let count = 0;
  for (const st of data.students) {
    for (const dim of dims) {
      if ((st.ratingsByDimension[dim.code] ?? "") !== (draft[st.studentId]?.[dim.code] ?? "")) {
        count += 1;
      }
    }
  }
  return count;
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
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [draft, setDraft] = useState<RatingDraft>(() => buildInitialRatings(data));
  const [mobileShowDetail, setMobileShowDetail] = useState(hasExplicitSelection);
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const activeDims = useMemo(() => {
    if (!data.activeActivity) return [];
    const allowed = new Set(data.activeActivity.dimensionCodes);
    return data.dimensions.filter((d) => allowed.has(d.code));
  }, [data.activeActivity, data.dimensions]);

  const dirtyCount = useMemo(
    () => (data.activeActivity ? countChangedRatings(data, activeDims, draft) : 0),
    [data, activeDims, draft]
  );

  function handleSave(): void {
    const active = data.activeActivity;
    if (!active) return;
    const entries = data.students.flatMap((st) =>
      activeDims.map((dim) => ({
        studentId: st.studentId,
        dimensionCode: dim.code,
        rating: draft[st.studentId]?.[dim.code] ?? "",
      }))
    );
    startTransition(async () => {
      const res = await saveCocurricularAssessmentsAction({ activityId: active.id, entries });
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      toast.success("Penilaian kokurikuler berhasil disimpan.");
      router.refresh();
    });
  }

  function confirmDelete(): void {
    const active = data.activeActivity;
    if (!active) return;
    startTransition(async () => {
      const res = await deleteCocurricularActivityAction({ id: active.id });
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      toast.success("Kegiatan kokurikuler dihapus.");
      setDeleteOpen(false);
      router.refresh();
    });
  }

  const active = data.activeActivity;
  const isEmptyActivities = data.activities.length === 0;

  return (
    <>
      {isEmptyActivities ? (
        <EmptyState
          icon={<Sparkles className="size-6" />}
          title="Belum ada kegiatan kokurikuler pada semester ini"
          description="Buat kegiatan kokurikuler 8 Dimensi Profil Lulusan (atau P5RA) lalu beri capaian BB/MB/BSH/BSB per siswa."
          action={
            canManage ? (
              <Button onClick={() => { setCreateOpen(true); }}>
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
                onSelect={(id) => { setMobileShowDetail(true); onSelectActivity(id); }}
                onCreate={() => { setCreateOpen(true); }}
              />
            </Scrollable>
          </div>

          <div className={cn("min-w-0 space-y-3", mobileShowDetail ? "block" : "hidden lg:block")}>
            {active ? (
              <CocurricularDetailHeader
                activity={active}
                dimensionCount={activeDims.length}
                studentCount={data.students.length}
                classGroups={data.classGroups}
                activeClassId={data.activeClassGroup?.id ?? ""}
                canManage={canManage}
                onSelectClass={onSelectClass}
                onDelete={() => { setDeleteOpen(true); }}
                onBackToList={() => { setMobileShowDetail(false); }}
              />
            ) : null}

            {active && data.students.length > 0 ? (
              <CocurricularRatingTable
                students={data.students}
                dimensions={activeDims}
                draft={draft}
                canWrite={canWrite}
                onRate={(studentId, dimensionCode, rating) => {
                  setDraft((prev) => ({
                    ...prev,
                    [studentId]: { ...(prev[studentId] ?? {}), [dimensionCode]: rating },
                  }));
                }}
              />
            ) : (
              <EmptyState
                icon={<Sparkles className="size-5" />}
                title="Belum ada siswa aktif pada rombel terpilih"
                description="Pilih rombel lain di kanan atas untuk mengisi penilaian kokurikuler."
              />
            )}

            <StickySaveBar
              dirtyCount={canWrite ? dirtyCount : 0}
              label={`${dirtyCount} penilaian dimensi berubah`}
              isSaving={isPending}
              saveLabel="Simpan Penilaian"
              onSave={handleSave}
              onReset={() => { setDraft(buildInitialRatings(data)); }}
            />
          </div>
        </div>
      )}

      <CocurricularActivityDialog open={createOpen} onOpenChange={setCreateOpen} termId={termId} classGroups={data.classGroups} dimensions={data.dimensions} isMadrasah={isMadrasah} />
      <ConfirmDialog open={deleteOpen} onOpenChange={setDeleteOpen} title="Hapus Kegiatan Kokurikuler?" description="Kegiatan beserta seluruh penilaian dimensinya akan dihapus." confirmLabel="Hapus Kegiatan" isLoading={isPending} onConfirm={confirmDelete} />
    </>
  );
}
