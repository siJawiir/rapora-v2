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
    <div className="flex flex-col gap-3 rounded-[28px] border border-border bg-card p-3.5 shadow-2xs lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="w-full sm:w-72">
          <InputOption
            value={activeClass.id}
            onValueChange={(nextId) => {
              if (nextId) onClassChange(nextId);
            }}
            options={classOptions}
            clearable={false}
            size="sm"
            className="h-9"
            placeholder="Pilih rombel..."
          />
        </div>
        {activeClass.homeroomStaffName && (
          <Badge variant="outline">
            Wali: {activeClass.homeroomStaffName}
          </Badge>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <Button
          type="button"
          size="icon"
          variant="outline"
          className="size-9"
          aria-label="Tanggal sebelumnya"
          onClick={() => {
            onDateChange(shiftDateKey(dateKey, -1));
          }}
        >
          <ChevronLeft className="size-4" />
        </Button>
        <div className="w-44">
          <DatePicker
            value={dateKey}
            clearable={false}
            size="sm"
            buttonClassName="h-9"
            onChange={(nextDate) => {
              if (nextDate) onDateChange(nextDate);
            }}
          />
        </div>
        <Button
          type="button"
          size="icon"
          variant="outline"
          className="size-9"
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
            variant="ghost"
            className="h-9"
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
