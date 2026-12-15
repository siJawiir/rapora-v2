import { notFound } from "next/navigation";
import { FormalSklPrintSheet } from "@/features/graduation/components/formal-skl-print-sheet";
import { GraduationPrintControls } from "@/features/graduation/components/graduation-print-controls";
import { PaudSttbPrintSheet } from "@/features/graduation/components/paud-sttb-print-sheet";
import { getPrintableGraduationCertificate } from "@/features/graduation/repositories/graduation-print.repository";
import { BATCH_STATUS_META } from "@/features/graduation/utils/promotion-engine";
import { requirePagePermission } from "@/server/authz/guards";
import { PERMISSIONS } from "@/server/authz/permissions";

export const dynamic = "force-dynamic";

export default async function PrintGraduationCertificatePage({
  params,
}: {
  params: Promise<{ batchId: string; graduateId: string }>;
}): Promise<React.JSX.Element> {
  const ctx = await requirePagePermission([
    PERMISSIONS.GRADUATION_MANAGE,
    PERMISSIONS.PROMOTION_FINALIZE,
    PERMISSIONS.STUDENT_READ,
  ]);
  const { batchId, graduateId } = await params;

  const data = await getPrintableGraduationCertificate({
    schoolId: ctx.schoolId,
    batchId,
    graduateId,
  });
  if (!data) {
    notFound();
  }

  const isPaud = data.school.isEarlyChildhood;

  return (
    <div className="space-y-4">
      <GraduationPrintControls
        backHref="/app/graduation?tab=graduation"
        verificationCode={data.graduate.sklNumber}
        statusLabel={BATCH_STATUS_META[data.batch.status].label}
        isEarlyChildhood={isPaud}
        titleLabel={isPaud ? "STTB PAUD · Full Color A4" : "SKL Formal Akademik · A4"}
      />
      {isPaud ? <PaudSttbPrintSheet data={data} /> : <FormalSklPrintSheet data={data} />}
    </div>
  );
}
