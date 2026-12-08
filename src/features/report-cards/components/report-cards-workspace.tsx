"use client";

import { FileCheck2, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { EmptyState } from "@/components/feedback/empty-state";
import { Button } from "@/components/ui/button";
import { compileClassReportCardsAction } from "@/features/report-cards/actions/report-compile.actions";
import { MySubjectSubmissionsCard } from "@/features/report-cards/components/my-subject-submissions-card";
import { ReportCardsToolbar } from "@/features/report-cards/components/report-cards-toolbar";
import { ReportClassDetailPane } from "@/features/report-cards/components/report-class-detail-pane";
import { ReportClassSidebar } from "@/features/report-cards/components/report-class-sidebar";
import { ReportPeriodDialog } from "@/features/report-cards/components/report-period-dialog";
import type { ReportCardsWorkspaceData } from "@/features/report-cards/types/report-card.types";
import { cn } from "@/lib/utils";

interface ReportCardsWorkspaceProps {
  data: ReportCardsWorkspaceData;
  termId: string;
  termName: string;
  defaultCity: string;
  activeTab: "progress" | "ledger";
  hasExplicitClass: boolean;
  canManagePeriod: boolean;
  canCompile: boolean;
  canApprove: boolean;
  canPublish: boolean;
  myAssignmentIds: readonly string[];
}

export function ReportCardsWorkspace({
  data,
  termId,
  termName,
  defaultCity,
  activeTab,
  hasExplicitClass,
  canManagePeriod,
  canCompile,
  canApprove,
  canPublish,
  myAssignmentIds,
}: ReportCardsWorkspaceProps): React.JSX.Element {
  const router = useRouter();
  const [isCompiling, startCompile] = useTransition();
  const [periodDialogOpen, setPeriodDialogOpen] = useState(false);
  const [mobileShowDetail, setMobileShowDetail] = useState(
    hasExplicitClass || data.classGroups.length <= 1
  );

  function pushQuery(updates: Record<string, string | undefined>): void {
    const params = new URLSearchParams();
    params.set("tab", updates.tab ?? activeTab);
    const pId = updates.periodId ?? data.activePeriod?.id;
    const cId = updates.classId ?? data.activeClassGroup?.id;
    if (pId) params.set("periodId", pId);
    if (cId) params.set("classId", cId);
    router.push(`/app/report-cards?${params.toString()}`);
  }

  function handleCompile(): void {
    const period = data.activePeriod;
    const cls = data.activeClassGroup;
    if (!period || !cls) return;
    startCompile(async () => {
      const res = await compileClassReportCardsAction({
        reportPeriodId: period.id,
        classGroupId: cls.id,
      });
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      const count = res.data?.compiledCount ?? 0;
      toast.success(`Nilai berhasil ditarik untuk ${count} siswa.`);
      router.refresh();
    });
  }

  const activePeriod = data.activePeriod;
  const activeClass = data.activeClassGroup;
  const showSidebar = data.classGroups.length > 1;
  const hasWorkspace = Boolean(activePeriod && activeClass);

  return (
    <div className="space-y-4">
      <ReportCardsToolbar
        periods={data.periods}
        activePeriod={activePeriod}
        canManagePeriod={canManagePeriod}
        onSelectPeriod={(id) => { pushQuery({ periodId: id }); }}
        onOpenPeriodDialog={() => { setPeriodDialogOpen(true); }}
      />

      {!activePeriod ? (
        <EmptyState
          icon={<FileCheck2 className="size-6" />}
          title={`Belum ada periode rapor pada ${termName}`}
          description="Buka periode rapor terlebih dahulu agar guru dapat menyiapkan nilai dan wali kelas dapat menerbitkan rapor."
          action={
            canManagePeriod ? (
              <Button onClick={() => { setPeriodDialogOpen(true); }}>
                <Plus className="size-4" />
                <span>Buka Periode Rapor</span>
              </Button>
            ) : undefined
          }
        />
      ) : null}

      {activePeriod && !activeClass && data.myTeachingSubmissions.length === 0 ? (
        <EmptyState
          icon={<FileCheck2 className="size-6" />}
          title="Belum ada kelas perwalian"
          description="Halaman rapor hanya menampilkan kelas perwalian Anda pada semester ini."
        />
      ) : null}

      {activePeriod && !activeClass && data.myTeachingSubmissions.length > 0 ? (
        <MySubjectSubmissionsCard
          reportPeriodId={activePeriod.id}
          items={data.myTeachingSubmissions}
          isHomeroomTeacher={false}
        />
      ) : null}

      {hasWorkspace && activePeriod && activeClass ? (
        <div className={cn("grid grid-cols-1 items-start gap-4", showSidebar && "lg:grid-cols-[264px_minmax(0,1fr)]")}>
          {showSidebar ? (
            <div className={cn(mobileShowDetail ? "hidden lg:block" : "block")}>
              <ReportClassSidebar
                classGroups={data.classGroups}
                activeClassId={activeClass.id}
                onSelectClass={(id) => {
                  setMobileShowDetail(true);
                  pushQuery({ classId: id });
                }}
              />
            </div>
          ) : null}

          <div className={cn("min-w-0", mobileShowDetail ? "block" : "hidden lg:block")}>
            <ReportClassDetailPane
              activePeriod={activePeriod}
              activeClass={activeClass}
              data={data}
              activeTab={activeTab}
              showSidebar={showSidebar}
              canCompile={canCompile}
              canApprove={canApprove}
              canPublish={canPublish}
              isCompiling={isCompiling}
              myAssignmentIds={myAssignmentIds}
              onTabChange={(nextTab) => { pushQuery({ tab: nextTab }); }}
              onBackToList={() => { setMobileShowDetail(false); }}
              onCompileClass={handleCompile}
            />
          </div>
        </div>
      ) : null}

      {hasWorkspace && activePeriod && activeClass && data.myTeachingSubmissions.length > 0 ? (
        <MySubjectSubmissionsCard
          reportPeriodId={activePeriod.id}
          items={data.myTeachingSubmissions}
          isHomeroomTeacher
        />
      ) : null}

      <ReportPeriodDialog
        open={periodDialogOpen}
        onOpenChange={setPeriodDialogOpen}
        termId={termId}
        termName={termName}
        defaultCity={defaultCity}
      />
    </div>
  );
}
