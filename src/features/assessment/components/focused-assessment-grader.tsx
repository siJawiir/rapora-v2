"use client";

import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { EmptyState } from "@/components/feedback/empty-state";
import { Card } from "@/components/ui/card";
import {
  FocusedGraderToolbar,
  type FocusedFilterMode,
} from "@/features/assessment/components/focused-grader-toolbar";
import { FocusedStudentRow } from "@/features/assessment/components/focused-student-row";
import { PasteScoresDialog } from "@/features/assessment/components/paste-scores-dialog";
import type { GradingPolicyConfig } from "@/features/assessment/engine/grading-types";
import type {
  GradebookAssessmentCol,
  GradebookObjectiveOption,
  GradebookScoreCell,
  GradebookStudentRow,
} from "@/features/assessment/types/assessment.types";
import {
  computeAssessmentStats,
  EMPTY_SCORE_CELL,
  isCellGraded,
  isCellNeedsRemedial,
} from "@/features/assessment/utils/assessment-ux-helpers";

interface FocusedAssessmentGraderProps {
  assessment: GradebookAssessmentCol;
  assessments: GradebookAssessmentCol[];
  objectives: GradebookObjectiveOption[];
  students: GradebookStudentRow[];
  policy: GradingPolicyConfig;
  kkmOverride: number | null;
  effectiveKktp: number;
  draft: Partial<Record<string, Partial<Record<string, GradebookScoreCell>>>>;
  canWrite: boolean;
  onCellChange: (studentId: string, assessmentId: string, next: GradebookScoreCell) => void;
  onBulkApplyScores: (
    assessmentId: string,
    updatesByStudentId: Partial<Record<string, GradebookScoreCell>>
  ) => void;
}

export function FocusedAssessmentGrader({
  assessment,
  assessments,
  objectives,
  students,
  policy,
  kkmOverride,
  effectiveKktp,
  draft,
  canWrite,
  onCellChange,
  onBulkApplyScores,
}: FocusedAssessmentGraderProps): React.JSX.Element {
  const [search, setSearch] = useState("");
  const [filterMode, setFilterMode] = useState<FocusedFilterMode>("all");
  const [pasteOpen, setPasteOpen] = useState(false);
  const [fillOpen, setFillOpen] = useState(false);

  const isQualitative = policy.scaleType === "QUALITATIVE";
  const stats = useMemo(
    () =>
      computeAssessmentStats({
        students,
        draft,
        assessmentId: assessment.id,
        maxScore: assessment.maxScore,
        isQualitative,
        effectiveKktp,
      }),
    [students, draft, assessment.id, assessment.maxScore, isQualitative, effectiveKktp]
  );

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((st) => {
      if (q) {
        const matchName = st.fullName.toLowerCase().includes(q);
        const matchNis = (st.nis ?? "").toLowerCase().includes(q);
        if (!matchName && !matchNis) return false;
      }
      const cell = draft[st.studentId]?.[assessment.id];
      if (filterMode === "ungraded") return !isCellGraded(cell, isQualitative);
      if (filterMode === "remedial") return isCellNeedsRemedial(cell, assessment.maxScore, effectiveKktp);
      return true;
    });
  }, [students, search, filterMode, draft, assessment.id, assessment.maxScore, isQualitative, effectiveKktp]);

  function handleNavigateRow(nextIndex: number): void {
    const el = document.querySelector<HTMLInputElement>(`input[data-focus-row="${nextIndex}"]`);
    el?.focus();
    el?.select();
  }

  function applySameScore(score: number, onlyEmpty: boolean): void {
    const updates: Partial<Record<string, GradebookScoreCell>> = {};
    for (const st of students) {
      const current = draft[st.studentId]?.[assessment.id] ?? EMPTY_SCORE_CELL;
      if (current.isExcused || (onlyEmpty && current.score !== null)) continue;
      updates[st.studentId] = { ...current, score };
    }
    onBulkApplyScores(assessment.id, updates);
    setFillOpen(false);
  }

  function applyPaudDefault(): void {
    const updates: Partial<Record<string, GradebookScoreCell>> = {};
    for (const st of students) {
      const current = draft[st.studentId]?.[assessment.id] ?? EMPTY_SCORE_CELL;
      if (current.isExcused || current.qualitative) continue;
      updates[st.studentId] = { ...current, qualitative: "BSH" };
    }
    onBulkApplyScores(assessment.id, updates);
  }

  return (
    <div className="space-y-3">
      <FocusedGraderToolbar
        search={search}
        filterMode={filterMode}
        stats={stats}
        maxScore={assessment.maxScore}
        isQualitative={isQualitative}
        canWrite={canWrite}
        fillOpen={fillOpen}
        onSearchChange={setSearch}
        onFilterModeChange={setFilterMode}
        onToggleFill={() => { setFillOpen((p) => !p); }}
        onOpenPaste={() => { setPasteOpen(true); }}
        onApplyPaudDefault={applyPaudDefault}
        onApplySameScore={applySameScore}
      />

      {filteredStudents.length > 0 ? (
        <Card padding="none" className="divide-y divide-border overflow-hidden">
          {filteredStudents.map((st, idx) => {
            const rowCells = draft[st.studentId] ?? {};
            return (
              <FocusedStudentRow
                key={st.studentId}
                student={st}
                rowIndex={idx}
                maxScore={assessment.maxScore}
                effectiveKktp={effectiveKktp}
                kkmOverride={kkmOverride}
                policy={policy}
                assessments={assessments}
                objectives={objectives}
                rowCells={rowCells}
                cell={rowCells[assessment.id] ?? EMPTY_SCORE_CELL}
                canWrite={canWrite}
                onChange={(next) => { onCellChange(st.studentId, assessment.id, next); }}
                onNavigateRow={handleNavigateRow}
              />
            );
          })}
        </Card>
      ) : (
        <EmptyState
          icon={<Search className="size-5" />}
          title="Tidak ada siswa yang cocok dengan filter"
          description="Coba ubah kata kunci pencarian atau pilih filter Semua."
        />
      )}

      <PasteScoresDialog
        open={pasteOpen}
        onOpenChange={setPasteOpen}
        assessmentTitle={assessment.title}
        maxScore={assessment.maxScore}
        students={students}
        onApply={(mapped) => {
          const updates: Partial<Record<string, GradebookScoreCell>> = {};
          for (const st of students) {
            const val = mapped[st.studentId];
            if (val === undefined) continue;
            const current = draft[st.studentId]?.[assessment.id] ?? EMPTY_SCORE_CELL;
            updates[st.studentId] = { ...current, score: val, isExcused: false };
          }
          onBulkApplyScores(assessment.id, updates);
        }}
      />
    </div>
  );
}
