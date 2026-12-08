"use client";

import { ArrowLeft, FileCheck2, FileSpreadsheet } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ReportLedgerTable } from "@/features/report-cards/components/report-ledger-table";
import { ReportProgressTab } from "@/features/report-cards/components/report-progress-tab";
import type {
  ReportCardsWorkspaceData,
  ReportClassOption,
  ReportPeriodOption,
} from "@/features/report-cards/types/report-card.types";

interface ReportClassDetailPaneProps {
  activePeriod: ReportPeriodOption;
  activeClass: ReportClassOption;
  data: ReportCardsWorkspaceData;
  activeTab: "progress" | "ledger";
  showSidebar: boolean;
  canCompile: boolean;
  canApprove: boolean;
  canPublish: boolean;
  isCompiling: boolean;
  myAssignmentIds: readonly string[];
  onTabChange: (nextTab: string) => void;
  onBackToList: () => void;
  onCompileClass: () => void;
}

export function ReportClassDetailPane({
  activePeriod,
  activeClass,
  data,
  activeTab,
  showSidebar,
  canCompile,
  canApprove,
  canPublish,
  isCompiling,
  myAssignmentIds,
  onTabChange,
  onBackToList,
  onCompileClass,
}: ReportClassDetailPaneProps): React.JSX.Element {
  return (
    <Tabs
      value={activeTab}
      onValueChange={(next) => { onTabChange(String(next)); }}
      className="space-y-4"
    >
      <div className="flex flex-col gap-3 border-b border-border pb-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 space-y-1">
          {showSidebar ? (
            <button
              type="button"
              onClick={onBackToList}
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline lg:hidden"
            >
              <ArrowLeft className="size-3.5" />
              <span>Semua Rombel</span>
            </button>
          ) : null}
          <h2 className="truncate text-base font-semibold text-foreground">
            {activeClass.name}
          </h2>
          <p className="text-xs text-muted-foreground">
            {activeClass.gradeLevelName} · {activeClass.studentCount} siswa
            {activeClass.homeroomStaffName ? ` · Wali: ${activeClass.homeroomStaffName}` : ""}
          </p>
        </div>

        <TabsList>
          <TabsTrigger value="progress" className="gap-1.5">
            <FileCheck2 className="size-4" />
            <span>Daftar Rapor ({data.reportCards.length})</span>
          </TabsTrigger>
          <TabsTrigger value="ledger" className="gap-1.5">
            <FileSpreadsheet className="size-4" />
            <span>Leger Nilai</span>
          </TabsTrigger>
        </TabsList>
      </div>

      <TabsContent value="progress">
        <ReportProgressTab
          periodId={activePeriod.id}
          totalStudentsCount={activeClass.studentCount}
          submissions={data.subjectSubmissions}
          cards={data.reportCards}
          uncompiledStudentCount={data.uncompiledStudentCount}
          canCompile={canCompile}
          canApprove={canApprove}
          canPublish={canPublish}
          isCompiling={isCompiling}
          myAssignmentIds={myAssignmentIds}
          onCompileClass={onCompileClass}
        />
      </TabsContent>

      <TabsContent value="ledger">
        <ReportLedgerTable
          className={activeClass.name}
          periodName={activePeriod.name}
          cards={data.reportCards}
        />
      </TabsContent>
    </Tabs>
  );
}
