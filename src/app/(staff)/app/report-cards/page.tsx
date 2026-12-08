import { FileCheck2 } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/feedback/empty-state";
import { PortalPageHeader } from "@/components/portal/portal-page-header";
import { Button } from "@/components/ui/button";
import { ReportCardsWorkspace } from "@/features/report-cards/components/report-cards-workspace";
import { getReportCardsWorkspaceData } from "@/features/report-cards/repositories/report-cards.repository";
import { requirePagePermission } from "@/server/authz/guards";
import {
  canCompileClassReport,
  canReadAllSchoolReports,
  hasPermission,
  PERMISSIONS,
} from "@/server/authz/permissions";
import { getActivePeriodContext } from "@/server/context/active-period";
import { prisma } from "@/server/db/prisma";

export const dynamic = "force-dynamic";

function resolveTab(raw?: string): "progress" | "ledger" {
  return raw === "ledger" ? "ledger" : "progress";
}

export default async function ReportCardsPage({
  searchParams,
}: {
  searchParams: Promise<{
    tab?: string;
    periodId?: string;
    classId?: string;
  }>;
}): Promise<React.JSX.Element> {
  const ctx = await requirePagePermission([
    PERMISSIONS.REPORT_READ,
    PERMISSIONS.REPORT_COMPILE_OWN,
    PERMISSIONS.REPORT_APPROVE,
    PERMISSIONS.REPORT_PUBLISH,
  ]);
  const query = await searchParams;
  const periodCtx = await getActivePeriodContext(ctx.schoolId);

  if (!periodCtx.activeAcademicYear || !periodCtx.activeTerm) {
    return (
      <div className="space-y-6">
        <PortalPageHeader
          title="Rapor"
          description="Atur tahun ajaran dan semester terlebih dahulu sebelum menyusun rapor."
        />
        <EmptyState
          icon={<FileCheck2 className="size-6" />}
          title="Belum ada tahun ajaran atau semester aktif"
          description="Buka Wizard Setup atau Pengaturan Tahun Ajaran untuk mengaktifkan semester berjalan."
          action={
            <Button render={<Link href="/app/setup" />}>Buka Wizard Setup</Button>
          }
        />
      </div>
    );
  }

  const academicYear = periodCtx.activeAcademicYear;
  const activeTerm = periodCtx.activeTerm;
  const canReadAll = canReadAllSchoolReports(ctx);

  const schoolInfo = await prisma.school.findUnique({
    where: { id: ctx.schoolId },
    select: { city: true },
  });

  const data = await getReportCardsWorkspaceData({
    schoolId: ctx.schoolId,
    academicYearId: academicYear.id,
    termId: activeTerm.id,
    selectedPeriodId: query.periodId,
    selectedClassGroupId: query.classId,
    homeroomClassGroupIds: ctx.homeroomClassGroupIds ?? [],
    staffId: ctx.staffId,
    canReadAll,
  });

  const canManagePeriod =
    hasPermission(ctx, PERMISSIONS.REPORT_APPROVE) ||
    hasPermission(ctx, PERMISSIONS.REPORT_PUBLISH) ||
    hasPermission(ctx, PERMISSIONS.SCHOOL_MANAGE);
  const activeClassId = data.activeClassGroup?.id ?? "";
  const canApprove = hasPermission(ctx, PERMISSIONS.REPORT_APPROVE);
  const canPublish = hasPermission(ctx, PERMISSIONS.REPORT_PUBLISH);
  const canCompile =
    (activeClassId ? canCompileClassReport(ctx, activeClassId) : false) ||
    canApprove ||
    canPublish;

  return (
    <div className="space-y-5">
      <PortalPageHeader
        title="Rapor"
        description={`Tahun Ajaran ${academicYear.name} · ${activeTerm.name}`}
      />

      <ReportCardsWorkspace
        data={data}
        termId={activeTerm.id}
        termName={activeTerm.name}
        defaultCity={schoolInfo?.city ?? "Indonesia"}
        activeTab={resolveTab(query.tab)}
        hasExplicitClass={Boolean(query.classId)}
        canManagePeriod={canManagePeriod}
        canCompile={canCompile}
        canApprove={canApprove}
        canPublish={canPublish}
        myAssignmentIds={ctx.teachingAssignmentIds ?? []}
      />
    </div>
  );
}
