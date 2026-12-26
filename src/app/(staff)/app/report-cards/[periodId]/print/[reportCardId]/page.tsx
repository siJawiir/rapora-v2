import { notFound, redirect } from "next/navigation";
import { ReportPrintControls } from "@/features/report-cards/components/report-print-controls";
import { ReportPrintSheet } from "@/features/report-cards/components/report-print-sheet";
import { getPrintableReportCard } from "@/features/report-cards/repositories/report-print.repository";
import { REPORT_CARD_STATUS_META } from "@/features/report-cards/utils/report-card-helpers";
import { isEarlyChildhoodLevel } from "@/features/report-cards/utils/report-print-helpers";
import { requirePagePermission } from "@/server/authz/guards";
import { canAccessClassReport, PERMISSIONS } from "@/server/authz/permissions";

export const dynamic = "force-dynamic";

export default async function PrintReportCardPage({
  params,
}: {
  params: Promise<{ periodId: string; reportCardId: string }>;
}): Promise<React.JSX.Element> {
  const ctx = await requirePagePermission([
    PERMISSIONS.REPORT_READ,
    PERMISSIONS.REPORT_COMPILE_OWN,
    PERMISSIONS.REPORT_APPROVE,
    PERMISSIONS.REPORT_PUBLISH,
  ]);
  const { periodId, reportCardId } = await params;

  const data = await getPrintableReportCard({
    schoolId: ctx.schoolId,
    reportCardId,
  });
  if (data?.period.id !== periodId) {
    notFound();
  }
  if (!canAccessClassReport(ctx, data.classGroup.id)) {
    redirect("/app?denied=1");
  }

  return (
    <div className="space-y-4 print:space-y-0">
      <ReportPrintControls
        backHref={`/app/report-cards?periodId=${periodId}&classId=${data.classGroup.id}`}
        verificationCode={data.reportCard.verificationCode}
        statusLabel={REPORT_CARD_STATUS_META[data.reportCard.status].label}
        isEarlyChildhood={isEarlyChildhoodLevel(
          data.school.level,
          data.classGroup.phase
        )}
      />
      <ReportPrintSheet data={data} />
    </div>
  );
}
