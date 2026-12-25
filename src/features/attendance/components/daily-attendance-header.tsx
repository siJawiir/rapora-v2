"use client";

import { CheckCircle2, RotateCcw, Save } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CardHeader } from "@/components/ui/card";
import { SearchInput } from "@/components/ui/search-input";
import {
  ATTENDANCE_STATUS_LIST,
  ATTENDANCE_STATUS_META,
  type AttendanceStatusValue,
  type AttendanceSummary,
} from "@/features/attendance/utils/attendance-helpers";
import { cn } from "@/lib/utils";

interface DailyAttendanceHeaderProps {
  search: string;
  onSearchChange: (value: string) => void;
  totalStudents: number;
  isDirty: boolean;
  hasSavedAnyDaily: boolean;
  canWrite: boolean;
  isPending: boolean;
  summary: AttendanceSummary;
  onMarkAllPresent: () => void;
  onSave: () => void;
}

export function DailyAttendanceHeader({
  search,
  onSearchChange,
  totalStudents,
  isDirty,
  hasSavedAnyDaily,
  canWrite,
  isPending,
  summary,
  onMarkAllPresent,
  onSave,
}: DailyAttendanceHeaderProps): React.JSX.Element {
  const counts: Record<AttendanceStatusValue, number> = {
    PRESENT: summary.present,
    SICK: summary.sick,
    PERMIT: summary.permit,
    ABSENT: summary.absent,
    LATE: summary.late,
    DISPENSATION: summary.dispensation,
  };

  return (
    <CardHeader className="space-y-2.5 border-b border-border p-3 sm:p-4">
      <div className="flex items-center gap-2 sm:justify-between">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <SearchInput
            size="sm"
            value={search}
            onChange={onSearchChange}
            placeholder="Cari siswa / NIS..."
            className="min-w-0 flex-1 sm:max-w-xs"
          />
          {!isDirty && hasSavedAnyDaily ? (
            <Badge variant="success" className="hidden sm:inline-flex">
              <CheckCircle2 />
              <span>Tersimpan</span>
            </Badge>
          ) : null}
          {isDirty ? (
            <Badge variant="warning" className="hidden sm:inline-flex">
              Belum Disimpan
            </Badge>
          ) : null}
        </div>

        {canWrite && totalStudents > 0 && (
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={isPending}
              onClick={onMarkAllPresent}
              className="px-3 sm:px-3.5"
            >
              <RotateCcw />
              <span className="sm:hidden">Hadir</span>
              <span className="hidden sm:inline">Semua Hadir</span>
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={isPending}
              onClick={onSave}
              className="hidden sm:inline-flex"
            >
              <Save />
              <span>{isPending ? "Menyimpan..." : "Simpan Absensi"}</span>
            </Button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-6 gap-1 sm:flex sm:flex-wrap sm:items-center sm:gap-1.5">
        {ATTENDANCE_STATUS_LIST.map((key) => {
          const meta = ATTENDANCE_STATUS_META[key];
          const count = counts[key];
          const hasCount = count > 0;
          return (
            <span
              key={key}
              title={meta.label}
              className={cn(
                "flex flex-col items-center justify-center rounded-2xl border px-1 py-1 text-center tabular-nums sm:flex-row sm:gap-1 sm:rounded-full sm:px-2.5 sm:py-0.5 sm:text-xs",
                hasCount
                  ? "border-border bg-muted/50 text-foreground"
                  : "border-border/60 bg-card text-muted-foreground/75"
              )}
            >
              <span className="text-[10px] leading-tight font-bold sm:text-xs">
                {meta.code}
              </span>
              <span className="hidden font-medium text-muted-foreground sm:inline">
                {meta.label}:
              </span>
              <span className="text-xs leading-tight font-bold sm:font-semibold">
                {count}
              </span>
            </span>
          );
        })}
      </div>
    </CardHeader>
  );
}
