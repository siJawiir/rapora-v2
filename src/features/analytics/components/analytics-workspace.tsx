"use client";

import { parseAsString, useQueryStates } from "nuqs";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { AchievementDistributionCard } from "@/features/analytics/components/achievement-distribution-card";
import { AnalyticsAssistantPanel } from "@/features/analytics/components/analytics-assistant-panel";
import { AnalyticsStatsGrid } from "@/features/analytics/components/analytics-stats-grid";
import { AnalyticsTabsBar } from "@/features/analytics/components/analytics-tabs-bar";
import { AttendanceTrendCard } from "@/features/analytics/components/attendance-trend-card";
import { EwsPanel } from "@/features/analytics/components/ews-panel";
import { ReportProgressCard } from "@/features/analytics/components/report-progress-card";
import type { AnalyticsWorkspaceData } from "@/features/analytics/types/analytics.types";

interface AnalyticsWorkspaceProps {
  data: AnalyticsWorkspaceData;
  activeTab: "overview" | "ews" | "assistant";
}

export function AnalyticsWorkspace({
  data,
  activeTab,
}: AnalyticsWorkspaceProps): React.JSX.Element {
  const [, setQuery] = useQueryStates(
    {
      tab: parseAsString,
      classId: parseAsString,
    },
    { shallow: false }
  );

  function pushQuery(updates: { tab?: string; classId?: string }): void {
    const nextClass = updates.classId ?? data.selectedClassId;
    void setQuery({
      tab: updates.tab ?? activeTab,
      classId: nextClass && nextClass !== "ALL" ? nextClass : null,
    });
  }

  const openEwsCount = data.overview.openHighEwsCount + data.overview.openMediumEwsCount;

  return (
    <div className="space-y-4">
      <AnalyticsStatsGrid overview={data.overview} aiUsage={data.aiUsage} />

      <Tabs
        value={activeTab}
        onValueChange={(val) => {
          pushQuery({ tab: String(val) });
        }}
        className="space-y-4"
      >
        <AnalyticsTabsBar
          classOptions={data.classOptions}
          selectedClassId={data.selectedClassId}
          openEwsCount={openEwsCount}
          onClassChange={(classId) => {
            pushQuery({ classId });
          }}
        />

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <AttendanceTrendCard
              trend={data.attendanceTrend}
              riskStudents={data.attendanceRiskStudents}
              averageRate={data.overview.averageAttendanceRate}
            />
            <AchievementDistributionCard
              isEarlyChildhood={data.school.isEarlyChildhood}
              items={data.subjectDistribution}
            />
          </div>
          <ReportProgressCard
            classProgress={data.classReportProgress}
            weakObjectives={data.weakObjectives}
          />
        </TabsContent>

        <TabsContent value="ews">
          <EwsPanel
            insights={data.ewsInsights}
            selectedClassId={data.selectedClassId}
          />
        </TabsContent>

        <TabsContent value="assistant">
          <AnalyticsAssistantPanel selectedClassId={data.selectedClassId} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
