"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { EmptyState } from "@/components/feedback/empty-state";
import { ConfirmDialog } from "@/components/portal/confirm-dialog";
import { Card, CardContent } from "@/components/ui/card";
import { PaginationBar } from "@/components/ui/pagination-bar";
import { deleteLearningObjectiveAction } from "@/features/settings/actions/curriculum.actions";
import { CopyObjectivesDialog } from "@/features/settings/components/copy-objectives-dialog";
import { ObjectiveDialog } from "@/features/settings/components/objective-dialog";
import {
  ObjectiveRowCard,
  type ObjectiveRowItem,
} from "@/features/settings/components/objective-row-card";
import { ObjectivesFilterBar } from "@/features/settings/components/objectives-filter-bar";
import { useClientPagination } from "@/hooks/use-client-pagination";

export type { ObjectiveRowItem };

interface ObjectivesTabProps {
  objectives: ObjectiveRowItem[];
  subjects: { id: string; code: string; name: string }[];
  gradeLevels: { id: string; name: string; phase: string; classNames: string[] }[];
  gradeSubjects: { gradeLevelId: string; subjectId: string }[];
}

function buildSubjectOptions(
  gradeSubjects: { gradeLevelId: string; subjectId: string }[],
  levelFilter: string,
  subjects: { id: string; name: string }[]
): { value: string; label: string }[] {
  const mappedIds = levelFilter
    ? new Set(gradeSubjects.filter((gs) => gs.gradeLevelId === levelFilter).map((gs) => gs.subjectId))
    : null;
  const pool = mappedIds && mappedIds.size > 0 ? subjects.filter((s) => mappedIds.has(s.id)) : subjects;
  return [{ value: "", label: "Semua Mata Pelajaran" }, ...pool.map((s) => ({ value: s.id, label: s.name }))];
}

function buildContextMessage(
  selectedLevel: { name: string; classNames: string[] } | null
): string {
  if (!selectedLevel) return "Seluruh TP/KD bersifat seragam per Tingkat × Mata Pelajaran.";
  const classesSuffix =
    selectedLevel.classNames.length > 0
      ? ` — berlaku seragam untuk rombel: ${selectedLevel.classNames.join(", ")}`
      : "";
  return `Standar TP/KD Bersama ${selectedLevel.name}${classesSuffix}`;
}

export function ObjectivesTab({
  objectives,
  subjects,
  gradeLevels,
  gradeSubjects,
}: ObjectivesTabProps): React.JSX.Element {
  const router = useRouter();
  const [levelFilter, setLevelFilter] = useState(gradeLevels.at(0)?.id ?? "");
  const [subjectFilter, setSubjectFilter] = useState("");
  const [termFilter, setTermFilter] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [copyOpen, setCopyOpen] = useState(false);
  const [editing, setEditing] = useState<ObjectiveRowItem | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<ObjectiveRowItem | null>(null);
  const [isPending, startTransition] = useTransition();

  const levelOptions = useMemo(
    () => [{ value: "", label: "Semua Tingkat" }, ...gradeLevels.map((g) => ({ value: g.id, label: `${g.name} (${g.phase})` }))],
    [gradeLevels]
  );
  const subjectOptions = useMemo(
    () => buildSubjectOptions(gradeSubjects, levelFilter, subjects),
    [gradeSubjects, levelFilter, subjects]
  );

  const scopedObjectives = useMemo(
    () =>
      objectives.filter((obj) => {
        if (levelFilter && obj.gradeLevel.id !== levelFilter) return false;
        if (subjectFilter && obj.subject.id !== subjectFilter) return false;
        if (termFilter && (obj.termType ?? "ALL") !== termFilter) return false;
        return true;
      }),
    [objectives, levelFilter, subjectFilter, termFilter]
  );

  const { search, setSearch, page, setPage, pageSize, setPageSize, paginatedItems, totalItems, totalPages } =
    useClientPagination(scopedObjectives, {
      searchFilter: (obj, q) =>
        obj.code.toLowerCase().includes(q) ||
        obj.description.toLowerCase().includes(q) ||
        obj.subject.name.toLowerCase().includes(q) ||
        obj.gradeLevel.name.toLowerCase().includes(q),
    });

  const selectedLevel = gradeLevels.find((g) => g.id === levelFilter) ?? null;
  const selectedSubject = subjects.find((s) => s.id === subjectFilter) ?? null;
  const contextMessage = buildContextMessage(selectedLevel);

  function confirmArchive(): void {
    if (!archiveTarget) return;
    startTransition(async () => {
      const res = await deleteLearningObjectiveAction({ id: archiveTarget.id });
      if (res.serverError) { toast.error(res.serverError); return; }
      toast.success(`TP/KD ${archiveTarget.code} diarsipkan.`);
      setArchiveTarget(null);
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      <ObjectivesFilterBar
        levelFilter={levelFilter}
        subjectFilter={subjectFilter}
        termFilter={termFilter}
        search={search}
        totalItems={totalItems}
        levelOptions={levelOptions}
        subjectOptions={subjectOptions}
        contextMessage={contextMessage}
        canCopyToLevel={Boolean(selectedLevel && selectedSubject && gradeLevels.length > 1)}
        onLevelChange={(val) => { setLevelFilter(val); setSubjectFilter(""); setPage(1); }}
        onSubjectChange={(val) => { setSubjectFilter(val); setPage(1); }}
        onTermChange={(val) => { setTermFilter(val); setPage(1); }}
        onSearchChange={setSearch}
        onOpenCopy={() => { setCopyOpen(true); }}
        onOpenCreate={() => { setEditing(null); setDialogOpen(true); }}
      />

      {scopedObjectives.length === 0 ? (
        <EmptyState
          title="Belum ada TP / KD pada filter ini"
          description="Tambahkan Tujuan Pembelajaran (Kurikulum Nasional) atau KD (K-13) di tingkat ini agar otomatis tersedia di seluruh rombel paralel."
          actionLabel="Tambah TP / KD"
          onAction={() => { setEditing(null); setDialogOpen(true); }}
        />
      ) : (
        <Card className="overflow-hidden">
          <CardContent className="divide-y divide-border p-0">
            {paginatedItems.length === 0 ? (
              <p className="px-4 py-10 text-center text-sm text-muted-foreground">
                Tidak ada TP / KD yang cocok dengan kata kunci pencarian.
              </p>
            ) : (
              paginatedItems.map((obj) => (
                <ObjectiveRowCard
                  key={obj.id}
                  objective={obj}
                  onEdit={(row) => { setEditing(row); setDialogOpen(true); }}
                  onArchive={setArchiveTarget}
                />
              ))
            )}
          </CardContent>
          <PaginationBar currentPage={page} pageSize={pageSize} totalItems={totalItems} totalPages={totalPages} onPageChange={setPage} onPageSizeChange={setPageSize} />
        </Card>
      )}

      <ObjectiveDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        subjects={subjects}
        gradeLevels={gradeLevels}
        defaultGradeLevelId={levelFilter || undefined}
        defaultSubjectId={subjectFilter || undefined}
        editing={editing}
      />

      {selectedLevel && selectedSubject && gradeLevels.length > 1 ? (
        <CopyObjectivesDialog
          key={`${selectedLevel.id}-${selectedSubject.id}`}
          open={copyOpen}
          onOpenChange={setCopyOpen}
          subjectId={selectedSubject.id}
          subjectName={selectedSubject.name}
          targetGradeLevelId={selectedLevel.id}
          targetGradeLevelName={selectedLevel.name}
          gradeLevels={gradeLevels}
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(archiveTarget)}
        onOpenChange={(open) => { if (!open) setArchiveTarget(null); }}
        title="Arsipkan TP / KD?"
        description={archiveTarget ? `TP/KD ${archiveTarget.code} pada ${archiveTarget.subject.name} (${archiveTarget.gradeLevel.name}) akan dinonaktifkan tanpa menghapus histori penilaian lama.` : ""}
        confirmLabel="Arsipkan"
        isLoading={isPending}
        onConfirm={confirmArchive}
      />
    </div>
  );
}
