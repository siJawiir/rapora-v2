"use client";

import { useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { TableCell, TableRow } from "@/components/ui/table";
import { GradebookScoreCellInput } from "@/features/assessment/components/gradebook-score-cell";
import type { GradingPolicyConfig } from "@/features/assessment/engine/grading-types";
import type {
  GradebookAssessmentCol,
  GradebookObjectiveOption,
  GradebookScoreCell,
  GradebookStudentRow,
} from "@/features/assessment/types/assessment.types";
import { buildStudentLiveGrade } from "@/features/assessment/utils/policy-resolver";

interface GradebookStudentRowViewProps {
  student: GradebookStudentRow;
  rowIndex: number;
  policy: GradingPolicyConfig;
  kkmOverride: number | null;
  effectiveKktp: number;
  assessments: GradebookAssessmentCol[];
  objectives: GradebookObjectiveOption[];
  rowCells: Partial<Record<string, GradebookScoreCell>>;
  canWrite: boolean;
  onCellChange: (
    studentId: string,
    assessmentId: string,
    next: GradebookScoreCell
  ) => void;
}

const EMPTY_CELL: GradebookScoreCell = {
  score: null,
  qualitative: null,
  remedialScore: null,
  isExcused: false,
};

export function GradebookStudentRowView({
  student,
  rowIndex,
  policy,
  kkmOverride,
  effectiveKktp,
  assessments,
  objectives,
  rowCells,
  canWrite,
  onCellChange,
}: GradebookStudentRowViewProps): React.JSX.Element {
  const liveGrade = useMemo(
    () =>
      buildStudentLiveGrade({
        studentCallName: student.callName,
        policy,
        kkmOverride,
        assessments,
        objectives,
        cellValues: rowCells,
      }),
    [student.callName, policy, kkmOverride, assessments, objectives, rowCells]
  );

  const isQualitative = policy.scaleType === "QUALITATIVE";
  const qualCount = assessments.filter(
    (a) => Boolean(rowCells[a.id]?.qualitative)
  ).length;

  return (
    <TableRow>
      <TableCell className="sticky left-0 z-10 w-[180px] max-w-[200px] min-w-[168px] border-r border-border bg-card sm:w-[220px] sm:max-w-[220px] sm:min-w-[220px]">
        <p className="truncate text-sm font-medium text-foreground">
          {String(student.rollNumber ?? rowIndex + 1).padStart(2, "0")}.{" "}
          {student.fullName}
        </p>
        <p className="text-[11px] text-muted-foreground tabular-nums">
          {student.gender} · NIS {student.nis ?? "-"}
        </p>
      </TableCell>

      {assessments.map((col, colIndex) => (
        <TableCell key={col.id} className="align-middle">
          <GradebookScoreCellInput
            rowIndex={rowIndex}
            colIndex={colIndex}
            maxScore={col.maxScore}
            kktp={effectiveKktp}
            isQualitative={isQualitative}
            cell={rowCells[col.id] ?? EMPTY_CELL}
            canWrite={canWrite}
            onChange={(next) => {
              onCellChange(student.studentId, col.id, next);
            }}
          />
        </TableCell>
      ))}

      <TableCell className="w-[128px] min-w-[128px] border-l border-border bg-card text-right md:sticky md:right-0 md:z-10">
        {liveGrade.mode === "QUALITATIVE" && (
          <Badge variant="outline" className="tabular-nums">
            {qualCount}/{assessments.length} terisi
          </Badge>
        )}
        {liveGrade.mode === "NUMERIC_100" && (
          <div className="inline-flex items-center gap-1.5">
            <span className="text-sm font-semibold text-foreground tabular-nums">
              {liveGrade.general?.finalScore ?? "—"}
            </span>
            {liveGrade.general?.predicate && (
              <Badge variant="default">{liveGrade.general.predicate}</Badge>
            )}
          </div>
        )}
        {liveGrade.mode === "K13_DUAL" && (
          <div className="text-xs font-medium tabular-nums">
            <span>KI-3: {liveGrade.knowledge?.finalScore ?? "—"}</span>
            <span className="ml-2 text-muted-foreground">
              KI-4: {liveGrade.skill?.finalScore ?? "—"}
            </span>
          </div>
        )}
      </TableCell>
    </TableRow>
  );
}
