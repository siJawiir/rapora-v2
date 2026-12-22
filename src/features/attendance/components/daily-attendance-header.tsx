"use client";

import { CheckCircle2, RotateCcw, Save } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CardHeader } from "@/components/ui/card";
import { ListSearchInput } from "@/components/ui/pagination-bar";
import {
  ATTENDANCE_STATUS_LIST,
  ATTENDANCE_STATUS_META,
  type AttendanceStatusValue,
  type AttendanceSummary,
} from "@/features/attendance/utils/attendance-helpers";

interface DailyAttendanceHeaderProps {
  search: string;
  onSearchChange: (value: string) => void;
  totalFiltered: number;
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
  totalFiltered,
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
    <CardHeader className="space-y-3 border-b border-border p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <ListSearchInput
            value={search}
            onChange={onSearchChange}
            placeholder="Cari nama atau NIS siswa..."
            totalCount={totalFiltered}
          />
          <Badge variant={isDirty ? "warning" : "success"}>
            {isDirty ? "Belum Disimpan" : "Tersimpan"}
          </Badge>
        </div>

        {canWrite && totalStudents > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={isPending}
              onClick={onMarkAllPresent}
            >
              <RotateCcw className="size-3.5" />
              <span>Semua Hadir</span>
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={isPending}
              onClick={onSave}
            >
              <Save className="size-3.5" />
              <span>{isPending ? "Menyimpan..." : "Simpan Absensi"}</span>
            </Button>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1.5 text-xs">
        {ATTENDANCE_STATUS_LIST.map((key) => {
          const meta = ATTENDANCE_STATUS_META[key];
          return (
            <span
              key={key}
              className="inline-flex items-center gap-1 rounded-full border border-border bg-muted/40 px-2.5 py-0.5 font-medium text-foreground tabular-nums"
            >
              <span className="font-bold">{meta.code}</span>
              <span className="text-muted-foreground">{meta.label}:</span>
              <span>{counts[key]}</span>
            </span>
          );
        })}
        {hasSavedAnyDaily && !isDirty && (
          <span className="ml-auto inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="size-3.5" />
            <span>Data hari ini tersinkron</span>
          </span>
        )}
      </div>
    </CardHeader>
  );
}
