"use client";

import { AlertTriangle, BarChart3, Bot, Users } from "lucide-react";
import { InputOption, type OptionItem } from "@/components/ui/input-option";
import { Scrollable } from "@/components/ui/scrollable";
import { TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { AnalyticsClassFilterOption } from "@/features/analytics/types/analytics.types";

interface AnalyticsTabsBarProps {
  classOptions: AnalyticsClassFilterOption[];
  selectedClassId: string;
  openEwsCount: number;
  onClassChange: (classId: string) => void;
}

export function AnalyticsTabsBar({
  classOptions,
  selectedClassId,
  openEwsCount,
  onClassChange,
}: AnalyticsTabsBarProps): React.JSX.Element {
  const selectOptions: OptionItem[] = [
    { value: "ALL", label: "Semua Rombel" },
    ...classOptions.map((c) => ({
      value: c.id,
      label: c.name,
      description: c.gradeLevelName,
    })),
  ];

  return (
    <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
      <Scrollable orientation="horizontal" className="w-full sm:w-auto">
        <TabsList className="w-max min-w-full sm:w-auto">
          <TabsTrigger value="overview" className="gap-1.5 text-xs sm:text-sm">
            <BarChart3 className="size-3.5 sm:size-4" />
            <span>Ringkasan &amp; Grafik</span>
          </TabsTrigger>
          <TabsTrigger value="ews" className="gap-1.5 text-xs sm:text-sm">
            <AlertTriangle className="size-3.5 sm:size-4" />
            <span>Early Warning ({openEwsCount})</span>
          </TabsTrigger>
          <TabsTrigger value="assistant" className="gap-1.5 text-xs sm:text-sm">
            <Bot className="size-3.5 sm:size-4" />
            <span>Asisten AI</span>
          </TabsTrigger>
        </TabsList>
      </Scrollable>

      {classOptions.length > 1 && (
        <div className="w-full shrink-0 sm:w-56">
          <InputOption
            size="sm"
            searchable={false}
            leftIcon={<Users className="size-3.5" />}
            value={selectedClassId}
            options={selectOptions}
            onValueChange={(val) => {
              onClassChange(val || "ALL");
            }}
          />
        </div>
      )}
    </div>
  );
}
