"use client";

import { useRouter } from "next/navigation";
import type { OptionItem } from "@/components/ui/input-option";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { AdmissionsStatsGrid } from "@/features/admissions/components/admissions-stats-grid";
import { AdmissionsTabsBar } from "@/features/admissions/components/admissions-tabs-bar";
import { ApplicantsPanel } from "@/features/admissions/components/applicants-panel";
import { PeriodsPanel } from "@/features/admissions/components/periods-panel";
import { SelectionPanel } from "@/features/admissions/components/selection-panel";
import type { AdmissionsWorkspaceData } from "@/features/admissions/types/admission.types";
import { getPeriodStatusLabel } from "@/features/admissions/utils/admission-helpers";

interface AdmissionsWorkspaceProps {
  data: AdmissionsWorkspaceData;
  activeTab: "applicants" | "periods" | "selection";
  canManage: boolean;
  canVerify: boolean;
}

export function AdmissionsWorkspace({
  data,
  activeTab,
  canManage,
  canVerify,
}: AdmissionsWorkspaceProps): React.JSX.Element {
  const router = useRouter();

  function pushQuery(updates: { tab?: string; periodId?: string }): void {
    const params = new URLSearchParams();
    params.set("tab", updates.tab ?? activeTab);
    const pId = updates.periodId ?? data.selectedPeriod?.id;
    if (pId) params.set("periodId", pId);
    router.push(`/app/admissions?${params.toString()}`);
  }

  const pendingVerifyCount = data.applicants.filter(
    (a) => a.status === "SUBMITTED" || a.status === "VERIFYING" || a.status === "REVISION_NEEDED"
  ).length;
  const verifiedCount = data.applicants.filter((a) => a.status === "VERIFIED").length;
  const acceptedCount = data.applicants.filter(
    (a) => a.status === "ACCEPTED" || a.status === "RE_REGISTERED" || a.status === "ENROLLED"
  ).length;

  const periodOptions: OptionItem[] = data.periods.map((p) => ({
    value: p.id,
    label: p.name,
    description: `${p.gradeLevelName} · ${getPeriodStatusLabel(p.status)}`,
  }));

  return (
    <div className="space-y-4">
      <AdmissionsStatsGrid
        totalApplicants={data.applicants.length}
        pendingVerifyCount={pendingVerifyCount}
        verifiedCount={verifiedCount}
        acceptedOrEnrolledCount={acceptedCount}
        capacity={data.selectedPeriod?.capacity ?? 0}
      />

      <Tabs
        value={activeTab}
        onValueChange={(val) => {
          pushQuery({ tab: String(val) });
        }}
        className="space-y-4"
      >
        <AdmissionsTabsBar
          schoolSlug={data.school.slug}
          periodOptions={periodOptions}
          selectedPeriodId={data.selectedPeriod?.id ?? ""}
          applicantsCount={data.applicants.length}
          periodsCount={data.periods.length}
          onPeriodChange={(periodId) => {
            pushQuery({ periodId });
          }}
        />

        <TabsContent value="applicants">
          <ApplicantsPanel
            selectedPeriod={data.selectedPeriod}
            applicants={data.applicants}
            canVerify={canVerify}
          />
        </TabsContent>

        <TabsContent value="periods">
          <PeriodsPanel
            schoolLevel={data.school.level}
            academicYears={data.academicYears}
            gradeLevels={data.gradeLevels}
            periods={data.periods}
            canManage={canManage}
          />
        </TabsContent>

        <TabsContent value="selection">
          <SelectionPanel
            selectedPeriod={data.selectedPeriod}
            applicants={data.applicants}
            activeClasses={data.activeClasses}
            canManage={canManage}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
