"use client";

import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import type { DailyAttendanceRowItem } from "@/features/attendance/repositories/attendance.repository";
import {
  ATTENDANCE_STATUS_LIST,
  ATTENDANCE_STATUS_META,
  type AttendanceStatusValue,
} from "@/features/attendance/utils/attendance-helpers";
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
  const activeMeta = ATTENDANCE_STATUS_META[status];
  const hasApprovedLeave =
    row.source === "LEAVE_REQUEST" || row.hasApprovedLeaveToday;

  return (
    <div className="flex flex-col gap-2 px-3 py-2.5 transition-colors hover:bg-muted/25 sm:px-4 sm:py-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
          <span className="w-5 shrink-0 text-[11px] font-semibold text-muted-foreground tabular-nums sm:w-6 sm:text-xs">
            {orderText}
          </span>
          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-semibold text-primary sm:size-8 sm:text-xs">
            {getInitials(row.fullName)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-semibold text-foreground sm:text-sm">
              {row.fullName}
            </p>
            <p className="truncate text-[11px] text-muted-foreground tabular-nums sm:text-xs">
              {row.gender} · NIS {row.nis ?? "-"}
            </p>
          </div>
          {hasApprovedLeave ? (
            <Badge variant="default" className="shrink-0 text-[10px]">
              Izin
            </Badge>
          ) : null}
          <span
            className={cn(
              "ml-auto shrink-0 text-[11px] font-semibold sm:hidden",
              status === "PRESENT"
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-foreground"
            )}
          >
            {activeMeta.label}
          </span>
        </div>

        <div className="grid grid-cols-6 gap-1.5 sm:flex sm:shrink-0 sm:items-center sm:gap-1">
          {ATTENDANCE_STATUS_LIST.map((opt) => {
            const meta = ATTENDANCE_STATUS_META[opt];
            const active = status === opt;
            return (
              <button
                key={opt}
                type="button"
                title={meta.label}
                aria-label={`${meta.label} untuk ${row.fullName}`}
                aria-pressed={active}
                disabled={!canWrite || disabled}
                onClick={() => {
                  onStatusChange(row.studentId, opt);
                }}
                className={cn(
                  "h-8.5 rounded-full border text-xs font-semibold transition-all active:scale-95 sm:h-8 sm:min-w-8 sm:px-2",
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
        <div className="sm:pl-14">
          <Input
            inputSize="sm"
            value={note}
            disabled={!canWrite || disabled}
            onChange={(e) => {
              onNoteChange(row.studentId, e.target.value);
            }}
            placeholder="Catatan keterangan (opsional)..."
            className="max-w-md"
          />
        </div>
      )}
    </div>
  );
}
