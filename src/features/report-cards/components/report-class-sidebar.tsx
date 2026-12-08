"use client";

import { ChevronRight } from "lucide-react";
import { Scrollable } from "@/components/ui/scrollable";
import type { ReportClassOption } from "@/features/report-cards/types/report-card.types";
import { cn } from "@/lib/utils";

interface ReportClassSidebarProps {
  classGroups: ReportClassOption[];
  activeClassId: string;
  onSelectClass: (id: string) => void;
}

function getRoleNote(cg: ReportClassOption): string {
  if (cg.isHomeroom) return "Wali Kelas";
  if (cg.homeroomStaffName) return `Wali: ${cg.homeroomStaffName}`;
  return "Belum ada wali";
}

export function ReportClassSidebar({
  classGroups,
  activeClassId,
  onSelectClass,
}: ReportClassSidebarProps): React.JSX.Element {
  return (
    <aside className="lg:sticky lg:top-[4.5rem]">
      <Scrollable className="lg:max-h-[calc(100dvh-5.5rem)] lg:pr-1">
        <div className="space-y-2">
          {classGroups.map((cg) => {
            const active = cg.id === activeClassId;
            const roleNote = getRoleNote(cg);
            const pct =
              cg.studentCount > 0
                ? Math.min(100, Math.round((cg.compiledCount / cg.studentCount) * 100))
                : 0;

            return (
              <button
                key={cg.id}
                type="button"
                onClick={() => { onSelectClass(cg.id); }}
                className={cn(
                  "flex w-full items-center justify-between gap-2.5 rounded-xl border p-3 text-left transition-colors",
                  active
                    ? "border-primary bg-primary/5 ring-1 ring-primary/20"
                    : "border-border bg-card hover:border-primary/40 hover:bg-muted/30"
                )}
              >
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div>
                    <p className="truncate text-sm font-semibold text-foreground">
                      {cg.name}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {cg.studentCount} siswa · {roleNote}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] text-muted-foreground tabular-nums">
                      <span>{cg.compiledCount}/{cg.studentCount} ditarik</span>
                      <span>{cg.publishedCount} terbit</span>
                    </div>
                    <div className="h-1 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>
                <ChevronRight className="size-4 shrink-0 text-muted-foreground lg:hidden" />
              </button>
            );
          })}
        </div>
      </Scrollable>
    </aside>
  );
}
