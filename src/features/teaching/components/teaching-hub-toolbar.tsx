"use client";

import { ListSearchInput } from "@/components/ui/pagination-bar";
import { cn } from "@/lib/utils";

export interface GradeOptionItem {
  id: string;
  name: string;
  order: number;
}

interface TeachingHubToolbarProps {
  search: string;
  onSearchChange: (val: string) => void;
  totalFiltered: number;
  gradeFilter: string;
  onGradeFilterChange: (id: string) => void;
  gradeOptions: GradeOptionItem[];
  canViewAll: boolean;
  hasStaffProfile: boolean;
  scope: "MINE" | "ALL";
  onScopeChange: (next: "MINE" | "ALL") => void;
  totalSchoolAssignments: number;
}

export function TeachingHubToolbar({
  search,
  onSearchChange,
  totalFiltered,
  gradeFilter,
  onGradeFilterChange,
  gradeOptions,
  canViewAll,
  hasStaffProfile,
  scope,
  onScopeChange,
  totalSchoolAssignments,
}: TeachingHubToolbarProps): React.JSX.Element {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-3.5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-2">
        <ListSearchInput
          value={search}
          onChange={onSearchChange}
          placeholder="Cari mapel, rombel, atau guru..."
          totalCount={totalFiltered}
        />
        {gradeOptions.length > 1 && (
          <div className="flex flex-wrap items-center gap-1 rounded-lg border border-border bg-muted/40 p-0.5">
            <button
              type="button"
              onClick={() => {
                onGradeFilterChange("ALL");
              }}
              className={cn(
                "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                gradeFilter === "ALL"
                  ? "bg-background text-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Semua Tingkat
            </button>
            {gradeOptions.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => {
                  onGradeFilterChange(g.id);
                }}
                className={cn(
                  "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                  gradeFilter === g.id
                    ? "bg-background text-foreground shadow-2xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {g.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {canViewAll && hasStaffProfile && (
        <div className="flex items-center gap-1 self-start rounded-lg border border-border bg-muted/40 p-0.5 sm:self-auto">
          <button
            type="button"
            onClick={() => {
              onScopeChange("MINE");
            }}
            className={cn(
              "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
              scope === "MINE"
                ? "bg-background text-foreground shadow-2xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Penugasan Saya
          </button>
          <button
            type="button"
            onClick={() => {
              onScopeChange("ALL");
            }}
            className={cn(
              "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
              scope === "ALL"
                ? "bg-background text-foreground shadow-2xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Semua Sekolah ({totalSchoolAssignments})
          </button>
        </div>
      )}
    </div>
  );
}
