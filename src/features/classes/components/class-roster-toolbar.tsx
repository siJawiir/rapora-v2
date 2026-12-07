"use client";

import { UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CardHeader } from "@/components/ui/card";
import { ListSearchInput } from "@/components/ui/pagination-bar";
import { cn } from "@/lib/utils";

export type StudentGenderFilter = "ALL" | "L" | "P";

const GENDER_FILTERS: { key: StudentGenderFilter; label: string }[] = [
  { key: "ALL", label: "Semua" },
  { key: "L", label: "Laki-laki" },
  { key: "P", label: "Perempuan" },
];

interface ClassRosterToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  totalItems: number;
  hasEnrollments: boolean;
  genderFilter: StudentGenderFilter;
  onGenderFilterChange: (value: StudentGenderFilter) => void;
  canManage: boolean;
  availableCount: number;
  onOpenEnroll: () => void;
}

export function ClassRosterToolbar({
  search,
  onSearchChange,
  totalItems,
  hasEnrollments,
  genderFilter,
  onGenderFilterChange,
  canManage,
  availableCount,
  onOpenEnroll,
}: ClassRosterToolbarProps): React.JSX.Element {
  return (
    <CardHeader className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-2">
        <ListSearchInput
          value={search}
          onChange={onSearchChange}
          placeholder="Cari nama, NIS, atau NISN..."
          totalCount={totalItems}
        />
        {hasEnrollments && (
          <div className="flex items-center gap-1 rounded-lg border border-border bg-muted/40 p-0.5">
            {GENDER_FILTERS.map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => {
                  onGenderFilterChange(opt.key);
                }}
                className={cn(
                  "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                  genderFilter === opt.key
                    ? "bg-background text-foreground shadow-2xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {canManage && (
        <Button
          type="button"
          size="sm"
          onClick={onOpenEnroll}
          disabled={availableCount === 0}
        >
          <UserPlus className="size-4" />
          <span>Tambah Siswa ({availableCount})</span>
        </Button>
      )}
    </CardHeader>
  );
}
