"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { InputOption, type OptionItem } from "@/components/ui/input-option";
import type { AttendanceClassOption } from "@/features/attendance/types/attendance.types";
import { shiftDateKey } from "@/features/attendance/utils/attendance-helpers";

interface AttendanceFilterBarProps {
  activeClass: AttendanceClassOption;
  classOptions: OptionItem[];
  dateKey: string;
  todayKey: string;
  onClassChange: (nextClassId: string) => void;
  onDateChange: (nextDateKey: string) => void;
}

export function AttendanceFilterBar({
  activeClass,
  classOptions,
  dateKey,
  todayKey,
  onClassChange,
  onDateChange,
}: AttendanceFilterBarProps): React.JSX.Element {
  return (
    <div className="flex flex-col gap-2.5 rounded-[24px] border border-border bg-card p-3 shadow-2xs sm:rounded-[28px] sm:p-3.5 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-2.5">
        <div className="w-full sm:w-64">
          <InputOption
            value={activeClass.id}
            onValueChange={(nextId) => {
              if (nextId) onClassChange(nextId);
            }}
            options={classOptions}
            clearable={false}
            size="sm"
            placeholder="Pilih rombel..."
          />
        </div>
        {activeClass.homeroomStaffName && (
          <>
            <p className="px-1 text-[11px] text-muted-foreground sm:hidden">
              Wali Kelas: {activeClass.homeroomStaffName}
            </p>
            <Badge variant="outline" className="hidden sm:inline-flex">
              Wali: {activeClass.homeroomStaffName}
            </Badge>
          </>
        )}
      </div>

      <div className="flex w-full items-center gap-1.5 lg:w-auto">
        <Button
          type="button"
          size="icon-header"
          variant="outline"
          className="shrink-0"
          aria-label="Tanggal sebelumnya"
          onClick={() => {
            onDateChange(shiftDateKey(dateKey, -1));
          }}
        >
          <ChevronLeft className="size-4" />
        </Button>
        <div className="min-w-0 flex-1 lg:w-48 lg:flex-none">
          <DatePicker
            value={dateKey}
            clearable={false}
            size="sm"
            onChange={(nextDate) => {
              if (nextDate) onDateChange(nextDate);
            }}
          />
        </div>
        <Button
          type="button"
          size="icon-header"
          variant="outline"
          className="shrink-0"
          aria-label="Tanggal berikutnya"
          onClick={() => {
            onDateChange(shiftDateKey(dateKey, 1));
          }}
        >
          <ChevronRight className="size-4" />
        </Button>
        {dateKey !== todayKey && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="shrink-0 px-2.5 sm:px-3.5"
            onClick={() => {
              onDateChange(todayKey);
            }}
          >
            Hari Ini
          </Button>
        )}
      </div>
    </div>
  );
}
