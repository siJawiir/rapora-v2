"use client";

import { LayoutGrid, List, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ListSearchInput } from "@/components/ui/pagination-bar";
import { cn } from "@/lib/utils";

interface ClassesToolbarProps {
  hasClasses: boolean;
  canManage: boolean;
  gradeLevels: { id: string; name: string }[];
  selectedGradeId: string;
  onSelectGrade: (gradeId: string) => void;
  search: string;
  onSearchChange: (value: string) => void;
  viewMode: "grid" | "table";
  onViewModeChange: (mode: "grid" | "table") => void;
  onOpenNew: () => void;
}

export function ClassesToolbar({
  hasClasses,
  canManage,
  gradeLevels,
  selectedGradeId,
  onSelectGrade,
  search,
  onSearchChange,
  viewMode,
  onViewModeChange,
  onOpenNew,
}: ClassesToolbarProps): React.JSX.Element | null {
  if (!hasClasses && !canManage) return null;

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-2">
        {gradeLevels.length > 1 && (
          <div className="flex flex-wrap items-center gap-1 rounded-lg border border-border bg-muted/40 p-0.5">
            <button
              type="button"
              onClick={() => {
                onSelectGrade("ALL");
              }}
              className={cn(
                "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                selectedGradeId === "ALL"
                  ? "bg-background text-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Semua
            </button>
            {gradeLevels.map((gl) => (
              <button
                key={gl.id}
                type="button"
                onClick={() => {
                  onSelectGrade(gl.id);
                }}
                className={cn(
                  "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                  selectedGradeId === gl.id
                    ? "bg-background text-foreground shadow-2xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {gl.name}
              </button>
            ))}
          </div>
        )}

        {hasClasses && (
          <ListSearchInput
            value={search}
            onChange={onSearchChange}
            placeholder="Cari rombel atau wali kelas..."
          />
        )}
      </div>

      <div className="flex items-center justify-between gap-2 sm:justify-end">
        {hasClasses && (
          <div className="flex items-center rounded-lg border border-border bg-muted/40 p-0.5">
            <button
              type="button"
              aria-label="Tampilan Kartu"
              onClick={() => {
                onViewModeChange("grid");
              }}
              className={cn(
                "inline-flex size-7 items-center justify-center rounded-md transition-colors",
                viewMode === "grid"
                  ? "bg-background text-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <LayoutGrid className="size-3.5" />
            </button>
            <button
              type="button"
              aria-label="Tampilan Tabel"
              onClick={() => {
                onViewModeChange("table");
              }}
              className={cn(
                "inline-flex size-7 items-center justify-center rounded-md transition-colors",
                viewMode === "table"
                  ? "bg-background text-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <List className="size-3.5" />
            </button>
          </div>
        )}

        {canManage && (
          <Button size="sm" onClick={onOpenNew}>
            <Plus className="size-4" />
            <span>Buat Rombel</span>
          </Button>
        )}
      </div>
    </div>
  );
}
