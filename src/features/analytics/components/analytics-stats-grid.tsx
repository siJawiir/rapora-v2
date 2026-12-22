"use client";

import { AlertTriangle, CalendarCheck2, FileCheck2, Sparkles } from "lucide-react";
import { StatsCard } from "@/components/shared/stats-card";
import type { AnalyticsWorkspaceData } from "@/features/analytics/types/analytics.types";

interface AnalyticsStatsGridProps {
  overview: AnalyticsWorkspaceData["overview"];
  aiUsage: AnalyticsWorkspaceData["aiUsage"];
}

export function AnalyticsStatsGrid({
  overview,
  aiUsage,
}: AnalyticsStatsGridProps): React.JSX.Element {
  const totalOpenEws = overview.openHighEwsCount + overview.openMediumEwsCount;

  return (
    <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
      <StatsCard
        label="Kehadiran Rata-rata"
        value={`${overview.averageAttendanceRate}%`}
        hint={`${overview.totalStudentsEvaluated} siswa dipantau`}
        icon={CalendarCheck2}
        className="p-3.5 sm:p-4"
      />
      <StatsCard
        label="Rapor Terbit"
        value={`${overview.reportPublishedRate}%`}
        hint={`${overview.publishedReportCards}/${overview.totalReportCards} rapor semester`}
        icon={FileCheck2}
        className="p-3.5 sm:p-4"
      />
      <StatsCard
        label="EWS Terbuka"
        value={totalOpenEws}
        hint={`${overview.openHighEwsCount} tinggi · ${overview.openMediumEwsCount} sedang`}
        icon={AlertTriangle}
        className="p-3.5 sm:p-4"
      />
      <StatsCard
        label="Kuota AI Bulan Ini"
        value={`${aiUsage.monthCalls}/${aiUsage.monthlyQuota}`}
        hint={`${aiUsage.totalTokens.toLocaleString("id-ID")} token terpakai`}
        icon={Sparkles}
        className="p-3.5 sm:p-4"
      />
    </div>
  );
}
