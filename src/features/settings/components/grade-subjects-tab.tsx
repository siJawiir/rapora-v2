"use client";

import { Layers } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { EmptyState } from "@/components/feedback/empty-state";
import { ConfirmDialog } from "@/components/portal/confirm-dialog";
import { Button } from "@/components/ui/button";
import {
  deleteGradeSubjectAction,
  seedGradeSubjectsForLevelAction,
} from "@/features/settings/actions/grade-subject.actions";
import { CopyGradeSubjectsDialog } from "@/features/settings/components/copy-grade-subjects-dialog";
import {
  GradeLevelSidebar,
  type GradeLevelSummaryItem,
} from "@/features/settings/components/grade-level-sidebar";
import {
  GradeSubjectDialog,
  type GradeSubjectRowItem,
} from "@/features/settings/components/grade-subject-dialog";
import { GradeSubjectsDetailPane } from "@/features/settings/components/grade-subjects-detail-pane";
import { cn } from "@/lib/utils";

interface GradeSubjectsTabProps {
  academicYearId: string | null;
  academicYearName: string | null;
  defaultCurriculumType: "KURIKULUM_NASIONAL" | "KURIKULUM_2013" | "CUSTOM";
  gradeLevels: { id: string; name: string; phase: string; classNames: string[] }[];
  subjects: { id: string; code: string; name: string }[];
  policies: { id: string; name: string; defaultKktp: number | null }[];
  gradeSubjects: GradeSubjectRowItem[];
}

function buildLevelSummaries(
  gradeLevels: GradeSubjectsTabProps["gradeLevels"],
  gradeSubjects: GradeSubjectRowItem[]
): GradeLevelSummaryItem[] {
  const counts = new Map<string, number>();
  for (const gs of gradeSubjects) {
    counts.set(gs.gradeLevelId, (counts.get(gs.gradeLevelId) ?? 0) + 1);
  }
  return gradeLevels.map((g) => ({
    id: g.id,
    name: g.name,
    phase: g.phase,
    subjectCount: counts.get(g.id) ?? 0,
    classNames: g.classNames,
  }));
}

export function GradeSubjectsTab({
  academicYearId,
  academicYearName,
  defaultCurriculumType,
  gradeLevels,
  subjects,
  policies,
  gradeSubjects,
}: GradeSubjectsTabProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [selectedLevelId, setSelectedLevelId] = useState(gradeLevels.at(0)?.id ?? "");
  const [mobileDetail, setMobileDetail] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [copyOpen, setCopyOpen] = useState(false);
  const [editing, setEditing] = useState<GradeSubjectRowItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<GradeSubjectRowItem | null>(null);

  const levelSummaries = useMemo(
    () => buildLevelSummaries(gradeLevels, gradeSubjects),
    [gradeLevels, gradeSubjects]
  );

  const activeLevel =
    gradeLevels.find((g) => g.id === selectedLevelId) ?? gradeLevels.at(0);

  if (!academicYearId) {
    return (
      <EmptyState
        icon={<Layers className="size-6" />}
        title="Belum ada tahun ajaran aktif"
        description="Aktifkan tahun ajaran terlebih dahulu untuk mengatur struktur mata pelajaran per tingkat."
        action={<Button render={<Link href="/app/settings/academic-years" />}>Atur Tahun Ajaran</Button>}
      />
    );
  }

  if (!activeLevel) {
    return (
      <EmptyState
        icon={<Layers className="size-6" />}
        title="Belum ada tingkat kelas"
        description='Klik "Terapkan Preset yang Belum Ada" di atas untuk membuat struktur tingkat sesuai jenjang sekolah.'
      />
    );
  }

  const activeItems = gradeSubjects.filter((gs) => gs.gradeLevelId === activeLevel.id);
  const mappedSubjectIds = new Set(activeItems.map((i) => i.subjectId));
  const availableSubjects = subjects.filter((s) => !mappedSubjectIds.has(s.id));
  const sourceLevels = levelSummaries.filter(
    (l) => l.id !== activeLevel.id && l.subjectCount > 0
  );
  const nextOrder = activeItems.reduce((max, i) => Math.max(max, i.reportOrder), 0) + 1;

  function handleSeed(yearId: string, levelId: string, levelName: string): void {
    startTransition(async () => {
      const res = await seedGradeSubjectsForLevelAction({ academicYearId: yearId, gradeLevelId: levelId });
      if (res.serverError) { toast.error(res.serverError); return; }
      const count = res.data?.addedCount ?? 0;
      toast.success(count > 0 ? `${count} mapel ditambahkan ke ${levelName}.` : `Semua mapel aktif sudah ada pada ${levelName}.`);
      router.refresh();
    });
  }

  function handleDelete(target: GradeSubjectRowItem, levelName: string): void {
    startTransition(async () => {
      const res = await deleteGradeSubjectAction({ id: target.id });
      if (res.serverError) { toast.error(res.serverError); return; }
      toast.success(`${target.subjectName} dilepas dari ${levelName}.`);
      setDeleteTarget(null);
      router.refresh();
    });
  }

  return (
    <>
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[260px_minmax(0,1fr)]">
        <div className={cn(mobileDetail ? "hidden lg:block" : "block")}>
          <GradeLevelSidebar
            levels={levelSummaries}
            activeLevelId={activeLevel.id}
            onSelect={(id) => { setSelectedLevelId(id); setMobileDetail(true); }}
          />
        </div>
        <div className={cn(mobileDetail ? "block" : "hidden lg:block")}>
          <GradeSubjectsDetailPane
            academicYearName={academicYearName}
            levelName={activeLevel.name}
            levelPhase={activeLevel.phase}
            classNames={activeLevel.classNames}
            items={activeItems}
            hasAvailableSubjects={availableSubjects.length > 0}
            hasSourceLevels={sourceLevels.length > 0}
            isPending={isPending}
            onBackToLevels={() => { setMobileDetail(false); }}
            onOpenCopy={() => { setCopyOpen(true); }}
            onSeedFromMaster={() => { handleSeed(academicYearId, activeLevel.id, activeLevel.name); }}
            onOpenAdd={() => { setEditing(null); setDialogOpen(true); }}
            onEdit={(row) => { setEditing(row); setDialogOpen(true); }}
            onDelete={setDeleteTarget}
          />
        </div>
      </div>

      <GradeSubjectDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        academicYearId={academicYearId}
        gradeLevelId={activeLevel.id}
        gradeLevelName={activeLevel.name}
        defaultCurriculumType={defaultCurriculumType}
        subjects={editing ? subjects : availableSubjects}
        policies={policies}
        nextOrder={nextOrder}
        editing={editing}
      />

      {sourceLevels.length > 0 ? (
        <CopyGradeSubjectsDialog
          key={activeLevel.id}
          open={copyOpen}
          onOpenChange={setCopyOpen}
          academicYearId={academicYearId}
          targetGradeLevelId={activeLevel.id}
          targetGradeLevelName={activeLevel.name}
          sourceLevels={sourceLevels.map((s) => ({ id: s.id, name: s.name, count: s.subjectCount }))}
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(next) => { if (!next) setDeleteTarget(null); }}
        title="Lepas Mapel dari Tingkat?"
        description={deleteTarget ? `Mata pelajaran "${deleteTarget.subjectName}" akan dilepas dari struktur ${activeLevel.name}.` : ""}
        confirmLabel="Lepas Mapel"
        isLoading={isPending}
        onConfirm={() => { if (deleteTarget) handleDelete(deleteTarget, activeLevel.name); }}
      />
    </>
  );
}
