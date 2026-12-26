import { VerificationQrCode } from "@/components/shared/verification-qr-code";
import { formatIndonesianDate } from "@/features/report-cards/utils/report-print-helpers";

interface ReportPrintSignaturesProps {
  schoolName: string;
  issuePlace: string;
  issueDate: string;
  homeroomStaffName: string | null;
  homeroomStaffNip: string | null;
  principalName: string | null;
  principalNip: string | null;
  verificationCode?: string | null;
  version?: number;
}

export function ReportPrintSignatures({
  schoolName,
  issuePlace,
  issueDate,
  homeroomStaffName,
  homeroomStaffNip,
  principalName,
  principalNip,
  verificationCode,
  version,
}: ReportPrintSignaturesProps): React.JSX.Element {
  const formattedDate = formatIndonesianDate(issueDate);

  return (
    <div className={verificationCode ? "space-y-4 print:mt-auto" : "space-y-4"}>
      <footer className="report-print-avoid-break pt-6 text-center text-xs text-slate-900 print:pt-8">
        <div className="grid grid-cols-2 gap-8">
          <div>
            <p className="invisible" aria-hidden="true">
              &nbsp;
            </p>
            <p>Orang Tua / Wali</p>
            <div className="mx-auto mt-16 w-44 border-b border-slate-900 sm:w-56 print:w-52" />
          </div>

          <div>
            <p>
              {issuePlace}, {formattedDate}
            </p>
            <p>Wali Kelas</p>
            <div className="mx-auto mt-16 w-44 border-b border-slate-900 sm:w-56 print:w-52" />
            {homeroomStaffName ? (
              <p className="mt-1.5 font-bold text-slate-900">
                {homeroomStaffName}
              </p>
            ) : null}
            {homeroomStaffNip ? (
              <p className="text-[11px] text-slate-700">
                NIP. {homeroomStaffNip}
              </p>
            ) : null}
          </div>
        </div>

        <div className="mx-auto mt-8 max-w-xs">
          <p>Mengetahui,</p>
          <p>Kepala {schoolName}</p>
          <div className="mx-auto mt-16 w-48 border-b border-slate-900 sm:w-60 print:w-56" />
          {principalName ? (
            <p className="mt-1.5 font-bold text-slate-900">{principalName}</p>
          ) : null}
          {principalNip ? (
            <p className="text-[11px] text-slate-700">NIP. {principalNip}</p>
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
