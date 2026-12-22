"use client";

import { Card } from "@/components/ui/card";
import { QualitativeRatingPills } from "@/features/assessment/components/qualitative-rating-pills";
import type {
  CocurricularStudentRow,
  ProfileDimensionOption,
} from "@/features/assessment/types/assessment.types";

interface CocurricularMobileCardsProps {
  students: CocurricularStudentRow[];
  dimensions: ProfileDimensionOption[];
  draft: Partial<Record<string, Partial<Record<string, string>>>>;
  canWrite: boolean;
  onRate: (studentId: string, dimensionCode: string, rating: string) => void;
}

export function CocurricularMobileCards({
  students,
  dimensions,
  draft,
  canWrite,
  onRate,
}: CocurricularMobileCardsProps): React.JSX.Element {
  return (
    <div className="space-y-3 md:hidden">
      {students.map((st, rowIndex) => {
        const ratings = draft[st.studentId] ?? {};
        return (
          <Card key={st.studentId} padding="none" className="space-y-3 p-4">
            <div>
              <p className="truncate text-sm font-semibold text-foreground">
                {String(st.rollNumber ?? rowIndex + 1).padStart(2, "0")}. {st.fullName}
              </p>
              <p className="text-[11px] text-muted-foreground tabular-nums">
                NIS {st.nis ?? "-"}
              </p>
            </div>

            <div className="space-y-2.5">
              {dimensions.map((dim) => {
                const current = ratings[dim.code] ?? null;
                return (
                  <div key={dim.code} className="space-y-1.5">
                    <p className="text-xs font-medium text-muted-foreground">
                      {dim.name}
                    </p>
                    <QualitativeRatingPills
                      size="md"
                      fullWidth
                      value={current}
                      disabled={!canWrite}
                      onChange={(next) => {
                        onRate(st.studentId, dim.code, next ?? "");
                      }}
                    />
                  </div>
                );
              })}
            </div>
          </Card>
        );
      })}
    </div>
  );
}
