import { notFound } from "next/navigation";
import { GraduationPrintControls } from "@/features/graduation/components/graduation-print-controls";
import { TransferLetterPrintSheet } from "@/features/graduation/components/transfer-letter-print-sheet";
import { getPrintableTransferLetter } from "@/features/graduation/repositories/graduation-print.repository";
import { requirePagePermission } from "@/server/authz/guards";
import { PERMISSIONS } from "@/server/authz/permissions";

export const dynamic = "force-dynamic";

export default async function PrintTransferLetterPage({
  params,
}: {
  params: Promise<{ transferId: string }>;
}): Promise<React.JSX.Element> {
  const ctx = await requirePagePermission([
    PERMISSIONS.GRADUATION_MANAGE,
    PERMISSIONS.STUDENT_MANAGE,
    PERMISSIONS.STUDENT_READ,
  ]);
  const { transferId } = await params;

  const data = await getPrintableTransferLetter({
    schoolId: ctx.schoolId,
    transferId,
  });
  if (!data) {
    notFound();
  }

  return (
    <div className="space-y-4">
      <GraduationPrintControls
        backHref="/app/graduation?tab=transfers"
        verificationCode={data.transfer.letterNumber}
        statusLabel="Resmi Diterbitkan"
        titleLabel="Surat Keterangan Pindah · A4"
      />
      <TransferLetterPrintSheet data={data} />
    </div>
  );
}
