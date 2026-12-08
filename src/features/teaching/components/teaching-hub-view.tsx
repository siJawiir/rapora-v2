"use client";

import { BookOpenCheck, Users } from "lucide-react";
import { useMemo, useState } from "react";
import { EmptyState } from "@/components/feedback/empty-state";
import { HomeroomClassCard } from "@/features/teaching/components/homeroom-class-card";
import { TeachingAssignmentCard } from "@/features/teaching/components/teaching-assignment-card";
import {
  TeachingHubToolbar,
  type GradeOptionItem,
} from "@/features/teaching/components/teaching-hub-toolbar";
import type { TeachingHubData } from "@/features/teaching/types/teaching.types";

interface TeachingHubViewProps {
  data: TeachingHubData;
  canViewAll: boolean;
  hasStaffProfile: boolean;
}

export function TeachingHubView({
  data,
  canViewAll,
  hasStaffProfile,
}: TeachingHubViewProps): React.JSX.Element {
  const [search, setSearch] = useState("");
  const [gradeFilter, setGradeFilter] = useState("ALL");
  const [scope, setScope] = useState<"MINE" | "ALL">(
    hasStaffProfile && data.assignments.some((a) => a.isMine) ? "MINE" : "ALL"
  );

  const scopedAssignments = useMemo(() => {
    if (!canViewAll || scope === "MINE") {
      return hasStaffProfile
        ? data.assignments.filter((a) => a.isMine)
        : data.assignments;
    }
    return data.assignments;
  }, [data.assignments, canViewAll, scope, hasStaffProfile]);

  const gradeOptions = useMemo(() => {
    const map = new Map<string, GradeOptionItem>();
    for (const item of scopedAssignments) {
      map.set(item.gradeLevelId, {
        id: item.gradeLevelId,
        name: item.gradeLevelName,
        order: item.gradeOrder,
      });
    }
    return Array.from(map.values()).sort((a, b) => a.order - b.order);
  }, [scopedAssignments]);

  const filteredAssignments = useMemo(() => {
    const q = search.trim().toLowerCase();
    return scopedAssignments.filter((item) => {
      if (gradeFilter !== "ALL" && item.gradeLevelId !== gradeFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.subjectName.toLowerCase().includes(q) ||
        item.subjectCode.toLowerCase().includes(q) ||
        item.classGroupName.toLowerCase().includes(q) ||
        item.staffName.toLowerCase().includes(q)
      );
    });
  }, [scopedAssignments, gradeFilter, search]);

  const showTeacherName = canViewAll && scope === "ALL";

  return (
    <div className="space-y-6">
      {data.homeroomClasses.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <Users className="size-4 text-primary" />
            <h2 className="text-sm font-semibold tracking-tight text-foreground">
              Perwalian Saya ({data.homeroomClasses.length})
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {data.homeroomClasses.map((cls) => (
              <HomeroomClassCard key={cls.id} item={cls} />
            ))}
          </div>
        </section>
      )}

      <section className="space-y-4">
        <TeachingHubToolbar
          search={search}
          onSearchChange={setSearch}
          totalFiltered={filteredAssignments.length}
          gradeFilter={gradeFilter}
          onGradeFilterChange={setGradeFilter}
          gradeOptions={gradeOptions}
          canViewAll={canViewAll}
          hasStaffProfile={hasStaffProfile}
          scope={scope}
          onScopeChange={(next) => {
            setScope(next);
            setGradeFilter("ALL");
          }}
          totalSchoolAssignments={data.assignments.length}
        />

        {filteredAssignments.length === 0 ? (
          <EmptyState
            icon={<BookOpenCheck className="size-6" />}
            title="Belum ada penugasan mengajar yang tampil"
            description="Penugasan guru ke rombel dan mata pelajaran diatur melalui menu Rombel & Penugasan oleh Admin Sekolah atau Wakasek Kurikulum."
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredAssignments.map((item) => (
              <TeachingAssignmentCard
                key={item.id}
                item={item}
                showTeacherName={showTeacherName}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
