"use client";

import {
  ATTENDANCE_STATUS_LIST,
  ATTENDANCE_STATUS_META,
  type AttendanceStatusValue,
} from "@/features/attendance/utils/attendance-helpers";
import type { DailyAttendanceRowItem } from "@/features/attendance/repositories/attendance.repository";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface DailyAttendanceRowProps {
  row: DailyAttendanceRowItem;
  displayOrder: number;
  status: AttendanceStatusValue;
  note: string;
  canWrite: boolean;
  disabled: boolean;
  onStatusChange: (studentId: string, nextStatus: AttendanceStatusValue) => void;
  onNoteChange: (studentId: string, nextNote: string) => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0].charAt(0)}${parts[1].charAt(0)}`.toUpperCase();
}

export function DailyAttendanceRow({
  row,
  displayOrder,
  status,
  note,
  canWrite,
  disabled,
  onStatusChange,
  onNoteChange,
}: DailyAttendanceRowProps): React.JSX.Element {
  const showNote = status !== "PRESENT" || note.trim().length > 0;
  const orderText = String(row.rollNumber ?? displayOrder).padStart(2, "0");

  return (
    <div className="flex flex-col gap-2.5 px-4 py-3 transition-colors hover:bg-muted/25">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <span className="w-6 shrink-0 text-xs font-medium text-muted-foreground tabular-nums">
            {orderText}
          </span>
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
            {getInitials(row.fullName)}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <p className="truncate text-sm font-medium text-foreground">
                {row.fullName}
              </p>
              {row.source === "LEAVE_REQUEST" || row.hasApprovedLeaveToday ? (
                <Badge variant="default" className="text-[10px]">
                  Izin Disetujui
                </Badge>
              ) : null}
              {row.savedStatus === null && (
                <span className="text-[11px] text-muted-foreground">
                  (default Hadir)
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground tabular-nums">
              {row.gender === "L" ? "Laki-laki" : "Perempuan"} · NIS{" "}
              {row.nis ?? "-"}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1 sm:shrink-0">
          {ATTENDANCE_STATUS_LIST.map((opt) => {
            const meta = ATTENDANCE_STATUS_META[opt];
            const active = status === opt;
            return (
              <button
                key={opt}
                type="button"
                title={meta.label}
                aria-label={`${meta.label} untuk ${row.fullName}`}
                disabled={!canWrite || disabled}
                onClick={() => {
                  onStatusChange(row.studentId, opt);
                }}
                className={cn(
                  "h-8 min-w-8 rounded-lg border px-2 text-xs font-semibold transition-colors",
                  "disabled:cursor-not-allowed disabled:opacity-60",
                  active
                    ? meta.activeClass
                    : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {meta.code}
              </button>
            );
          })}
        </div>
      </div>

      {showNote && (
        <div className="pl-9 sm:pl-14">
          <Input
            value={note}
            disabled={!canWrite || disabled}
            onChange={(e) => {
              onNoteChange(row.studentId, e.target.value);
            }}
            placeholder="Catatan keterangan (opsional)..."
            className="h-8 max-w-md text-xs"
          />
        </div>
      )}
    </div>
  );
}
