import { VerificationQrCode } from "@/components/shared/verification-qr-code";
import type { PrintableTransferLetterData } from "@/features/graduation/types/graduation.types";
import {
  formatBirthPlaceDateId,
  formatDateId,
} from "@/features/graduation/utils/certificate-helpers";

interface TransferLetterPrintSheetProps {
  data: PrintableTransferLetterData;
}

export function TransferLetterPrintSheet({
  data,
}: TransferLetterPrintSheetProps): React.JSX.Element {
  const issueCity = data.school.city ?? "Karanganyar";
  const issueDate = formatDateId(data.transfer.date);

  return (
    <article className="mx-auto w-full max-w-[210mm] overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-900 shadow-md print:max-w-none print:overflow-visible print:rounded-none print:border-0 print:shadow-none">
      <div className="h-2 w-full bg-slate-900" />
      <div className="space-y-6 p-8 print:p-2">
        <header className="border-b-2 border-slate-900 pb-4 text-center">
          <p className="text-xs font-bold tracking-wider text-slate-600 uppercase">
            {data.school.foundationName ?? data.school.governingBody ?? "Satuan Pendidikan Resmi"}
          </p>
          <h1 className="mt-1 text-xl font-extrabold tracking-tight text-slate-900 uppercase">
            {data.school.name}
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            {data.school.address}
            {data.school.npsn ? ` · NPSN ${data.school.npsn}` : ""}
          </p>
        </header>

        <div className="text-center">
          <h2 className="text-base font-extrabold tracking-wide uppercase underline">
            Surat Keterangan Pindah Sekolah
          </h2>
          <p className="mt-1 text-xs text-slate-600">
            Nomor: {data.transfer.letterNumber ?? "—"}
          </p>
        </div>

        <p className="text-sm leading-relaxed text-slate-700">
          Yang bertanda tangan di bawah ini Kepala <strong>{data.school.name}</strong> menerangkan
          bahwa peserta didik berikut:
        </p>

        <dl className="grid grid-cols-1 gap-2.5 rounded-lg border border-slate-200 bg-slate-50/70 p-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs text-slate-500">Nama Peserta Didik</dt>
            <dd className="font-bold text-slate-900">{data.student.fullName}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">NIS / NISN</dt>
            <dd className="font-semibold">
              {data.student.nis ?? "—"} / {data.student.nisn ?? "—"}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Tempat, Tanggal Lahir</dt>
            <dd className="font-semibold">
              {formatBirthPlaceDateId(data.student.birthPlace, data.student.birthDate)}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Kelas Terakhir</dt>
            <dd className="font-semibold">{data.student.className ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Sekolah Tujuan</dt>
            <dd className="font-bold text-slate-900">{data.transfer.otherSchool}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Alasan Pindah</dt>
            <dd className="font-semibold">{data.transfer.reason ?? "Mengikuti orang tua"}</dd>
          </div>
        </dl>

        <p className="text-sm leading-relaxed text-slate-700">
          Demikian surat keterangan pindah ini dibuat agar dapat dipergunakan sebagaimana mestinya
          untuk proses penerimaan di satuan pendidikan tujuan.
        </p>

        <div className="flex flex-col items-end justify-between gap-6 pt-4 sm:flex-row">
          <div className="flex items-center gap-3 rounded-xl border border-slate-300 px-3 py-2 text-[11px] text-slate-600">
            {data.transfer.letterNumber ? (
              <VerificationQrCode value={`/verify/${data.transfer.letterNumber}`} size={56} />
            ) : null}
            <div>
              <p className="font-semibold text-slate-800">Kode Verifikasi QR</p>
              <p className="font-mono">/verify/{data.transfer.letterNumber ?? ""}</p>
            </div>
          </div>
          <div className="min-w-56 text-center text-xs text-slate-700">
            <p>
              {issueCity}, {issueDate}
            </p>
            <p className="mt-0.5 font-semibold">Kepala {data.school.name}</p>
            <div className="h-16" />
            <p className="font-bold text-slate-900 underline">
              {data.school.principalName ?? "Kepala Sekolah"}
            </p>
            {data.school.principalNip ? <p>NIP. {data.school.principalNip}</p> : null}
          </div>
        </div>
      </div>
    </article>
  );
}
