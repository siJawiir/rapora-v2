"use client";

import { Card } from "@/components/ui/card";
import { Scrollable } from "@/components/ui/scrollable";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { GradebookColHead } from "@/features/assessment/components/gradebook-col-head";
import { GradebookStudentRowView } from "@/features/assessment/components/gradebook-student-row";
import type { GradingPolicyConfig } from "@/features/assessment/engine/grading-types";
import type {
  GradebookAssessmentCol,
  GradebookObjectiveOption,
  GradebookScoreCell,
  GradebookStudentRow,
} from "@/features/assessment/types/assessment.types";

interface GradebookTableProps {
  policy: GradingPolicyConfig;
  kkmOverride: number | null;
  effectiveKktp: number;
  assessments: GradebookAssessmentCol[];
  objectives: GradebookObjectiveOption[];
  students: GradebookStudentRow[];
  draft: Partial<Record<string, Partial<Record<string, GradebookScoreCell>>>>;
  canWrite: boolean;
  onCellChange: (
    studentId: string,
    assessmentId: string,
    next: GradebookScoreCell
  ) => void;
  onEditAssessment: (col: GradebookAssessmentCol) => void;
  onDeleteAssessment: (col: GradebookAssessmentCol) => void;
}

export function GradebookTable({
  policy,
  kkmOverride,
  effectiveKktp,
  assessments,
  objectives,
  students,
  draft,
  canWrite,
  onCellChange,
  onEditAssessment,
  onDeleteAssessment,
}: GradebookTableProps): React.JSX.Element {
  const isQualitative = policy.scaleType === "QUALITATIVE";

  return (
    <Card padding="none" className="overflow-hidden">
      <Scrollable orientation="horizontal">
        <Table>
          <TableHeader className="bg-surface-subtle">
            <TableRow className="hover:bg-transparent">
              <TableHead className="sticky left-0 z-20 w-[180px] max-w-[200px] min-w-[168px] border-r border-border bg-surface-subtle sm:w-[220px] sm:max-w-[220px] sm:min-w-[220px]">
                Siswa ({students.length})
              </TableHead>
              {assessments.map((col) => (
                <GradebookColHead
                  key={col.id}
                  assessment={col}
                  isQualitative={isQualitative}
                  canWrite={canWrite}
                  onEdit={onEditAssessment}
                  onDelete={onDeleteAssessment}
                />
              ))}
              <TableHead className="w-[128px] min-w-[128px] border-l border-border bg-surface-subtle text-right md:sticky md:right-0 md:z-20">
                Nilai Akhir
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {students.map((student, rowIndex) => (
              <GradebookStudentRowView
                key={student.studentId}
                student={student}
                rowIndex={rowIndex}
                policy={policy}
                kkmOverride={kkmOverride}
                effectiveKktp={effectiveKktp}
                assessments={assessments}
                objectives={objectives}
                rowCells={draft[student.studentId] ?? {}}
                canWrite={canWrite}
                onCellChange={onCellChange}
              />
            ))}
          </TableBody>
        </Table>
      </Scrollable>
    </Card>
  );
}
