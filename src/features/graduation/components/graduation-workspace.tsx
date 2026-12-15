"use client";

import { useRouter } from "next/navigation";
import type { OptionItem } from "@/components/ui/input-option";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { GraduationPanel } from "@/features/graduation/components/graduation-panel";
import { GraduationStatsGrid } from "@/features/graduation/components/graduation-stats-grid";
import { GraduationTabsBar } from "@/features/graduation/components/graduation-tabs-bar";
import { PromotionPanel } from "@/features/graduation/components/promotion-panel";
import { RolloverWizardPanel } from "@/features/graduation/components/rollover-wizard-panel";
import { TransfersPanel } from "@/features/graduation/components/transfers-panel";
import type { GraduationWorkspaceData } from "@/features/graduation/types/graduation.types";
import type { PeriodStatus } from "@/generated/prisma/client";

interface GraduationWorkspaceProps {
  data: GraduationWorkspaceData;
  activeTab: "promotion" | "rollover" | "graduation" | "transfers";
  canFinalizePromotion: boolean;
  canManageGraduation: boolean;
}

function formatYearStatusLabel(status: PeriodStatus): string {
  switch (status) {
    case "ACTIVE":
      return "Tahun Ajaran Aktif";
    case "CLOSED":
      return "Ditutup / Arsip";
    default:
      return "Draft";
  }
}

export function GraduationWorkspace({
  data,
  activeTab,
  canFinalizePromotion,
  canManageGraduation,
}: GraduationWorkspaceProps): React.JSX.Element {
  const router = useRouter();

  function pushQuery(updates: {
    tab?: string;
    yearId?: string;
    classId?: string;
  }): void {
    const params = new URLSearchParams();
    params.set("tab", updates.tab ?? activeTab);
    const yId = updates.yearId ?? data.activeAcademicYear?.id;
    const cId = updates.classId ?? data.selectedClassId ?? undefined;
    if (yId) params.set("yearId", yId);
    if (cId) params.set("classId", cId);
    router.push(`/app/graduation?${params.toString()}`);
  }

  const finalStudentsCount = data.finalClasses.reduce(
    (sum, cg) => sum + cg.studentCount,
    0
  );

  const yearOptions: OptionItem[] = data.academicYears.map((ay) => ({
    value: ay.id,
    label: ay.name,
    description: formatYearStatusLabel(ay.status),
  }));

  return (
    <div className="space-y-4">
      <GraduationStatsGrid
        nonFinalClassesCount={data.nonFinalClasses.length}
        finalStudentsCount={finalStudentsCount}
        finalClassesCount={data.finalClasses.length}
        alumniCount={data.alumniRows.length}
        transfersCount={data.transfers.length}
      />

      <Tabs
        value={activeTab}
        onValueChange={(val) => {
          pushQuery({ tab: String(val) });
        }}
        className="space-y-4"
      >
        <GraduationTabsBar
          yearOptions={yearOptions}
          activeYearId={data.activeAcademicYear?.id ?? ""}
          batchesCount={data.graduationBatches.length}
          transfersCount={data.transfers.length}
          onYearChange={(yearId) => {
            pushQuery({ yearId, classId: "" });
          }}
        />

        <TabsContent value="promotion">
          <PromotionPanel
            academicYearId={data.activeAcademicYear?.id ?? ""}
            nonFinalClasses={data.nonFinalClasses}
            selectedClassId={data.selectedClassId}
            gradeLevels={data.gradeLevels}
            rows={data.promotionRows}
            canFinalize={canFinalizePromotion}
            onSelectClass={(classId) => {
              pushQuery({ tab: "promotion", classId });
            }}
          />
        </TabsContent>

        <TabsContent value="rollover">
          <RolloverWizardPanel
            preview={data.rolloverPreview}
            canExecute={canFinalizePromotion || canManageGraduation}
          />
        </TabsContent>

        <TabsContent value="graduation">
          <GraduationPanel
            academicYearId={data.activeAcademicYear?.id ?? ""}
            academicYearName={data.activeAcademicYear?.name ?? ""}
            isEarlyChildhood={data.school.isEarlyChildhood}
            finalClasses={data.finalClasses}
            batches={data.graduationBatches}
            alumniRows={data.alumniRows}
            canManage={canManageGraduation}
          />
        </TabsContent>

        <TabsContent value="transfers">
          <TransfersPanel
            transfers={data.transfers}
            activeStudents={data.activeStudents}
            allClasses={data.allActiveClasses}
            canManage={canManageGraduation}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
