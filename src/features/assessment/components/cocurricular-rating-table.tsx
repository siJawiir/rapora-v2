"use client";

import { Card } from "@/components/ui/card";
import { Scrollable } from "@/components/ui/scrollable";
import { Table, TableBody } from "@/components/ui/table";
import { CocurricularMobileCards } from "@/features/assessment/components/cocurricular-mobile-cards";
import { CocurricularRatingRow } from "@/features/assessment/components/cocurricular-rating-row";
import { CocurricularTableHead } from "@/features/assessment/components/cocurricular-table-head";
import type {
  CocurricularStudentRow,
  ProfileDimensionOption,
} from "@/features/assessment/types/assessment.types";

interface CocurricularRatingTableProps {
  students: CocurricularStudentRow[];
  dimensions: ProfileDimensionOption[];
  draft: Partial<Record<string, Partial<Record<string, string>>>>;
  canWrite: boolean;
  onRate: (studentId: string, dimensionCode: string, rating: string) => void;
}

export function CocurricularRatingTable({
  students,
  dimensions,
  draft,
  canWrite,
  onRate,
}: CocurricularRatingTableProps): React.JSX.Element {
  return (
    <>
      <CocurricularMobileCards
        students={students}
        dimensions={dimensions}
        draft={draft}
        canWrite={canWrite}
        onRate={onRate}
      />

      <Card padding="none" className="hidden overflow-hidden md:block">
        <Scrollable orientation="horizontal">
          <Table>
            <CocurricularTableHead
              studentCount={students.length}
              dimensions={dimensions}
            />
            <TableBody>
              {students.map((st, idx) => (
                <CocurricularRatingRow
                  key={st.studentId}
                  student={st}
                  rowIndex={idx}
                  dimensions={dimensions}
                  ratings={draft[st.studentId] ?? {}}
                  canWrite={canWrite}
                  onRate={onRate}
                />
              ))}
            </TableBody>
          </Table>
        </Scrollable>
      </Card>
    </>
  );
}
