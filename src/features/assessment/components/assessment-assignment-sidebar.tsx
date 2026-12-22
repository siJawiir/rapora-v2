"use client";

import { ChevronRight } from "lucide-react";
import { useMemo, useState } from "react";
import { RailListItem } from "@/components/shared/rail-list-item";
import { SearchInput } from "@/components/ui/search-input";
import type { AssessmentAssignmentOption } from "@/features/assessment/types/assessment.types";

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
        <SearchInput
          size="sm"
          value={search}
          onChange={setSearch}
          placeholder="Cari mapel atau kelas..."
        />
      ) : null}

      <div className="space-y-2">
        {filtered.map((item) => {
          const active = item.id === activeId;
          const subtitle = item.isMine
            ? `${item.classGroupName} · ${item.studentCount} siswa`
            : `${item.classGroupName} · ${item.studentCount} siswa · ${item.staffName}`;

          return (
            <RailListItem
              key={item.id}
              title={item.subjectName}
              subtitle={subtitle}
              active={active}
              badge={<ChevronRight className="size-4 text-muted-foreground lg:hidden" />}
              progress={item.assessmentCount > 0 ? item.gradedProgressPercent : undefined}
              meta={
                item.assessmentCount > 0 ? (
                  <>
                    <span className="tabular-nums">{item.assessmentCount} penilaian</span>
                    <span className="font-medium tabular-nums">
                      {item.gradedProgressPercent}%
                    </span>
                  </>
                ) : (
                  <span>Belum ada penilaian</span>
                )
              }
              onClick={() => {
                onSelect(item.id);
              }}
            />
          );
        })}

        {filtered.length === 0 ? (
          <p className="rounded-[20px] border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
            Mapel tidak ditemukan.
          </p>
        ) : null}
      </div>
    </aside>
  );
}
