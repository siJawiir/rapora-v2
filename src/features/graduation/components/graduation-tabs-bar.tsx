"use client";

import {
  ArrowRightLeft,
  Calendar,
  CalendarClock,
  GraduationCap,
  TrendingUp,
} from "lucide-react";
import { InputOption, type OptionItem } from "@/components/ui/input-option";
import { Scrollable } from "@/components/ui/scrollable";
import { TabsList, TabsTrigger } from "@/components/ui/tabs";

interface GraduationTabsBarProps {
  yearOptions: OptionItem[];
  activeYearId: string;
  batchesCount: number;
  transfersCount: number;
  onYearChange: (yearId: string) => void;
}

export function GraduationTabsBar({
  yearOptions,
  activeYearId,
  batchesCount,
  transfersCount,
  onYearChange,
}: GraduationTabsBarProps): React.JSX.Element {
  return (
    <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
      <Scrollable orientation="horizontal" className="w-full sm:w-auto">
        <TabsList className="w-max min-w-full sm:w-auto">
          <TabsTrigger value="promotion" className="gap-1.5 text-xs sm:text-sm">
            <TrendingUp className="size-3.5 sm:size-4" />
            <span>Kenaikan</span>
          </TabsTrigger>
          <TabsTrigger value="rollover" className="gap-1.5 text-xs sm:text-sm">
            <CalendarClock className="size-3.5 sm:size-4" />
            <span>Rollover</span>
          </TabsTrigger>
          <TabsTrigger value="graduation" className="gap-1.5 text-xs sm:text-sm">
            <GraduationCap className="size-3.5 sm:size-4" />
            <span>Kelulusan ({batchesCount})</span>
          </TabsTrigger>
          <TabsTrigger value="transfers" className="gap-1.5 text-xs sm:text-sm">
            <ArrowRightLeft className="size-3.5 sm:size-4" />
            <span>Mutasi ({transfersCount})</span>
          </TabsTrigger>
        </TabsList>
      </Scrollable>

      <div className="w-full shrink-0 sm:w-56">
        <InputOption
          size="sm"
          searchable={false}
          leftIcon={<Calendar className="size-3.5" />}
          value={activeYearId}
          options={yearOptions}
          placeholder="Pilih tahun ajaran..."
          onValueChange={(val) => {
            if (val) onYearChange(val);
          }}
        />
      </div>
    </div>
  );
}
