"use client";

import {
  ArrowRightLeft,
  Calendar,
  CalendarClock,
  GraduationCap,
  TrendingUp,
} from "lucide-react";
import { InputOption, type OptionItem } from "@/components/ui/input-option";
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
      <div className="min-w-0">
        <TabsList className="w-max sm:w-auto">
          <TabsTrigger value="promotion">
            <TrendingUp />
            <span>Kenaikan</span>
          </TabsTrigger>
          <TabsTrigger value="rollover">
            <CalendarClock />
            <span>Rollover</span>
          </TabsTrigger>
          <TabsTrigger value="graduation">
            <GraduationCap />
            <span>Kelulusan ({batchesCount})</span>
          </TabsTrigger>
          <TabsTrigger value="transfers">
            <ArrowRightLeft />
            <span>Mutasi ({transfersCount})</span>
          </TabsTrigger>
        </TabsList>
      </div>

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
