import { VerificationQrCode } from "@/components/shared/verification-qr-code";
import { formatIndonesianDate } from "@/features/report-cards/utils/report-print-helpers";

interface ReportPrintSignaturesProps {
  issuePlace: string;
  issueDate: string;
  className: string;
  homeroomStaffName: string | null;
  homeroomStaffNip: string | null;
  principalName: string | null;
  principalNip: string | null;
  verificationCode?: string | null;
  version?: number;
}

export function ReportPrintSignatures({
  issuePlace,
  issueDate,
  className,
  homeroomStaffName,
  homeroomStaffNip,
  principalName,
  principalNip,
  verificationCode,
  version,
}: ReportPrintSignaturesProps): React.JSX.Element {
  const formattedDate = formatIndonesianDate(issueDate);

  return (
    <div className="space-y-3">
      <footer className="report-print-avoid-break grid grid-cols-1 gap-6 pt-3 text-center text-xs text-slate-800 sm:grid-cols-3 print:grid-cols-3">
        <div>
          <p>Mengetahui,</p>
          <p className="font-medium">Orang Tua / Wali</p>
          <p className="mt-14 font-bold text-slate-700">
            ( ............................ )
          </p>
        </div>
        <div>
          <p>Mengetahui,</p>
          <p className="font-medium">Kepala Sekolah</p>
          <p className="mt-14 font-bold underline">
            {principalName ?? "............................"}
          </p>
          {principalNip ? (
            <p className="text-[11px] text-slate-600">NIP {principalNip}</p>
          ) : null}
        </div>
        <div>
          <p>
            {issuePlace}, {formattedDate}
          </p>
          <p className="font-medium">Wali Kelas {className}</p>
          <p className="mt-14 font-bold underline">
            {homeroomStaffName ?? "............................"}
          </p>
          {homeroomStaffNip ? (
            <p className="text-[11px] text-slate-600">NIP {homeroomStaffNip}</p>
          ) : null}
        </div>
      </footer>

      {verificationCode ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-2.5 font-mono text-[10px] text-slate-500">
          <div className="space-y-0.5">
            <p className="font-semibold text-slate-700">
              Dokumen Rapor Resmi · Versi {version ?? 1}
            </p>
            <p>Verifikasi Keaslian: /verify/{verificationCode}</p>
          </div>
          <VerificationQrCode value={`/verify/${verificationCode}`} size={56} />
        </div>
      ) : null}
    </div>
  );
}
