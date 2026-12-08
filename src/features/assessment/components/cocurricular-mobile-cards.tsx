"use client";

import { Card } from "@/components/ui/card";
import type {
  CocurricularStudentRow,
  ProfileDimensionOption,
} from "@/features/assessment/types/assessment.types";
import { cn } from "@/lib/utils";

interface CocurricularMobileCardsProps {
  students: CocurricularStudentRow[];
  dimensions: ProfileDimensionOption[];
  draft: Partial<Record<string, Partial<Record<string, string>>>>;
  canWrite: boolean;
  onRate: (studentId: string, dimensionCode: string, rating: string) => void;
}

const RATING_CODES = ["BB", "MB", "BSH", "BSB"] as const;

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
          <Card key={st.studentId} className="space-y-3 p-3.5">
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
                const current = ratings[dim.code] ?? "";
                return (
                  <div key={dim.code} className="space-y-1">
                    <p className="text-xs font-medium text-muted-foreground">
                      {dim.name}
                    </p>
                    <div className="grid grid-cols-4 gap-1.5">
                      {RATING_CODES.map((code) => (
                        <button
                          key={code}
                          type="button"
                          disabled={!canWrite}
                          onClick={() => {
                            onRate(st.studentId, dim.code, current === code ? "" : code);
                          }}
                          className={cn(
                            "h-10 rounded-lg border text-xs font-semibold transition-colors",
                            current === code
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border bg-background text-muted-foreground hover:bg-muted"
                          )}
                        >
                          {code}
                        </button>
                      ))}
                    </div>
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

