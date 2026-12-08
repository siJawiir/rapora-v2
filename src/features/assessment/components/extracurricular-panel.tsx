"use client";

import { Award, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { EmptyState } from "@/components/feedback/empty-state";
import { ConfirmDialog } from "@/components/portal/confirm-dialog";
import { StickySaveBar } from "@/components/shared/sticky-save-bar";
import { Button } from "@/components/ui/button";
import { Scrollable } from "@/components/ui/scrollable";
import {
  removeExtracurricularMemberAction,
  saveExtracurricularAssessmentsAction,
} from "@/features/assessment/actions/extracurricular.actions";
import { ExtracurricularDetailHeader } from "@/features/assessment/components/extracurricular-detail-header";
import { ExtracurricularDialog } from "@/features/assessment/components/extracurricular-dialog";
import { ExtracurricularGradingList } from "@/features/assessment/components/extracurricular-grading-list";
import { ExtracurricularMembersDialog } from "@/features/assessment/components/extracurricular-members-dialog";
import { ExtracurricularSidebar } from "@/features/assessment/components/extracurricular-sidebar";
import type {
  ExtracurricularMemberRow,
  ExtracurricularOption,
  ExtracurricularPageData,
} from "@/features/assessment/types/assessment.types";
import {
  STICKY_SIDEBAR_CLASS,
  STICKY_SIDEBAR_SCROLL_CLASS,
} from "@/features/assessment/utils/assessment-ux-helpers";
import { cn } from "@/lib/utils";

interface ExtracurricularPanelProps {
  data: ExtracurricularPageData;
  academicYearId: string;
  termId: string;
  hasExplicitSelection: boolean;
  canManage: boolean;
  canWrite: boolean;
  onSelectExtra: (extraId: string) => void;
}

type ExtraDraft = Partial<Record<string, { predicate: string; description: string }>>;

function buildInitialDraft(members: readonly ExtracurricularMemberRow[]): ExtraDraft {
  const map: ExtraDraft = {};
  for (const m of members) {
    map[m.memberId] = { predicate: m.predicate, description: m.description };
  }
  return map;
}

function countChangedMembers(
  members: readonly ExtracurricularMemberRow[],
  draft: ExtraDraft
): number {
  let count = 0;
  for (const m of members) {
    const cur = draft[m.memberId];
    if (!cur) continue;
    if (cur.predicate !== m.predicate || cur.description !== m.description) count += 1;
  }
  return count;
}

export function ExtracurricularPanel({
  data,
  academicYearId,
  termId,
  hasExplicitSelection,
  canManage,
  canWrite,
  onSelectExtra,
}: ExtracurricularPanelProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [draft, setDraft] = useState<ExtraDraft>(() => buildInitialDraft(data.members));
  const [mobileShowDetail, setMobileShowDetail] = useState(hasExplicitSelection);
  const [extraDialogOpen, setExtraDialogOpen] = useState(false);
  const [editingExtra, setEditingExtra] = useState<ExtracurricularOption | null>(null);
  const [membersDialogOpen, setMembersDialogOpen] = useState(false);
  const [removeTarget, setRemoveTarget] = useState<ExtracurricularMemberRow | null>(null);

  const dirtyCount = useMemo(() => countChangedMembers(data.members, draft), [data.members, draft]);

  function handleSave(): void {
    const active = data.activeExtracurricular;
    if (!active) return;
    const entries = data.members.map((m) => ({
      memberId: m.memberId,
      predicate: draft[m.memberId]?.predicate ?? m.predicate,
      description: draft[m.memberId]?.description ?? m.description,
    }));
    startTransition(async () => {
      const res = await saveExtracurricularAssessmentsAction({ extracurricularId: active.id, termId, entries });
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      toast.success("Penilaian ekstrakurikuler disimpan.");
      router.refresh();
    });
  }

  function confirmRemove(): void {
    if (!removeTarget) return;
    startTransition(async () => {
      const res = await removeExtracurricularMemberAction({ memberId: removeTarget.memberId });
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      toast.success(`${removeTarget.fullName} dikeluarkan dari ekskul.`);
      setRemoveTarget(null);
      router.refresh();
    });
  }

  const active = data.activeExtracurricular;
  const isEmptyExtras = data.extracurriculars.length === 0;

  return (
    <>
      {isEmptyExtras ? (
        <EmptyState
          icon={<Award className="size-6" />}
          title="Belum ada ekstrakurikuler terdaftar"
          description="Buat daftar ekstrakurikuler sekolah, tambahkan anggota siswa, lalu isi predikat semester ini."
          action={
            canManage ? (
              <Button onClick={() => { setEditingExtra(null); setExtraDialogOpen(true); }}>
                <Plus className="size-4" />
                <span>Buat Ekskul Pertama</span>
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[272px_minmax(0,1fr)]">
          <div className={cn(STICKY_SIDEBAR_CLASS, mobileShowDetail ? "hidden lg:block" : "block")}>
            <Scrollable className={STICKY_SIDEBAR_SCROLL_CLASS}>
              <ExtracurricularSidebar
                extracurriculars={data.extracurriculars}
                activeId={active?.id ?? ""}
                canManage={canManage}
                onSelect={(id) => { setMobileShowDetail(true); onSelectExtra(id); }}
                onCreate={() => { setEditingExtra(null); setExtraDialogOpen(true); }}
              />
            </Scrollable>
          </div>

          <div className={cn("min-w-0 space-y-3", mobileShowDetail ? "block" : "hidden lg:block")}>
            {active ? (
              <ExtracurricularDetailHeader
                extra={active}
                canManage={canManage}
                onEdit={() => { setEditingExtra(active); setExtraDialogOpen(true); }}
                onAddMembers={() => { setMembersDialogOpen(true); }}
                onBackToList={() => { setMobileShowDetail(false); }}
              />
            ) : null}

            {active && data.members.length > 0 ? (
              <ExtracurricularGradingList
                members={data.members}
                draft={draft}
                canWrite={canWrite}
                canManage={canManage}
                disabled={isPending}
                onChangeGrade={(memberId, field, value) => {
                  setDraft((prev) => ({
                    ...prev,
                    [memberId]: {
                      predicate: prev[memberId]?.predicate ?? "",
                      description: prev[memberId]?.description ?? "",
                      [field]: value,
                    },
                  }));
                }}
                onRemoveMember={setRemoveTarget}
              />
            ) : (
              <EmptyState
                icon={<Award className="size-5" />}
                title={active ? `Belum ada anggota di ${active.name}` : "Pilih ekstrakurikuler"}
                description="Tambahkan anggota siswa terlebih dahulu untuk mengisi predikat semester ini."
              />
            )}

            <StickySaveBar
              dirtyCount={canWrite ? dirtyCount : 0}
              label={`${dirtyCount} nilai ekskul berubah`}
              isSaving={isPending}
              saveLabel="Simpan Nilai"
              onSave={handleSave}
              onReset={() => { setDraft(buildInitialDraft(data.members)); }}
            />
          </div>
        </div>
      )}

      <ExtracurricularDialog open={extraDialogOpen} onOpenChange={setExtraDialogOpen} staffList={data.staffList} editing={editingExtra} />
      {active ? <ExtracurricularMembersDialog key={active.id} open={membersDialogOpen} onOpenChange={setMembersDialogOpen} extracurricularId={active.id} academicYearId={academicYearId} availableStudents={data.availableStudents} /> : null}
      <ConfirmDialog open={Boolean(removeTarget)} onOpenChange={(next) => { if (!next) setRemoveTarget(null); }} title="Keluarkan Anggota?" description={removeTarget ? `${removeTarget.fullName} akan dikeluarkan dari daftar anggota ekskul tahun ajaran ini.` : ""} confirmLabel="Keluarkan" isLoading={isPending} onConfirm={confirmRemove} />
    </>
  );
}
