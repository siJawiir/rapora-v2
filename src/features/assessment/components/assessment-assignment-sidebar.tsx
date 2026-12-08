"use client";

import { ChevronRight, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import type { AssessmentAssignmentOption } from "@/features/assessment/types/assessment.types";
import { cn } from "@/lib/utils";

interface AssessmentAssignmentSidebarProps {
  assignments: AssessmentAssignmentOption[];
  activeId: string;
  onSelect: (assignmentId: string) => void;
}

export function AssessmentAssignmentSidebar({
  assignments,
  activeId,
  onSelect,
}: AssessmentAssignmentSidebarProps): React.JSX.Element {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return assignments;
    return assignments.filter(
      (a) =>
        a.subjectName.toLowerCase().includes(q) ||
        a.classGroupName.toLowerCase().includes(q) ||
        a.staffName.toLowerCase().includes(q)
    );
  }, [assignments, search]);

  return (
    <aside className="space-y-2.5">
      {assignments.length > 4 ? (
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => { setSearch(e.target.value); }}
            placeholder="Cari mapel atau kelas..."
            className="h-9 pl-8 text-xs"
          />
        </div>
      ) : null}

      <div className="space-y-2">
        {filtered.map((item) => {
          const active = item.id === activeId;
          const subtitle = item.isMine
            ? `${item.classGroupName} · ${item.studentCount} siswa`
            : `${item.classGroupName} · ${item.studentCount} siswa · ${item.staffName}`;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => { onSelect(item.id); }}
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
                    {item.subjectName}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {subtitle}
                  </p>
                </div>

                {item.assessmentCount > 0 ? (
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] text-muted-foreground tabular-nums">
                      <span>{item.assessmentCount} penilaian</span>
                      <span>{item.gradedProgressPercent}%</span>
                    </div>
                    <div className="h-1 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary transition-all"
                        style={{ width: `${item.gradedProgressPercent}%` }}
                      />
                    </div>
                  </div>
                ) : (
                  <p className="text-[11px] text-muted-foreground">
                    Belum ada penilaian
                  </p>
                )}
              </div>

              <ChevronRight className="size-4 shrink-0 text-muted-foreground lg:hidden" />
            </button>
          );
        })}

        {filtered.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
            Mapel tidak ditemukan.
          </p>
        ) : null}
      </div>
    </aside>
  );
}

