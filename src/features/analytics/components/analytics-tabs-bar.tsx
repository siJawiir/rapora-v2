"use client";

import { AlertTriangle, BarChart3, Bot, Users } from "lucide-react";
import { InputOption, type OptionItem } from "@/components/ui/input-option";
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
      <div className="min-w-0">
        <TabsList className="w-max sm:w-auto">
          <TabsTrigger value="overview">
            <BarChart3 />
            <span>Ringkasan &amp; Grafik</span>
          </TabsTrigger>
          <TabsTrigger value="ews">
            <AlertTriangle />
            <span>Early Warning ({openEwsCount})</span>
          </TabsTrigger>
          <TabsTrigger value="assistant">
            <Bot />
            <span>Asisten AI</span>
          </TabsTrigger>
        </TabsList>
      </div>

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
