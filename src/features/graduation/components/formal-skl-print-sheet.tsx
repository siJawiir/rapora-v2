import { VerificationQrCode } from "@/components/shared/verification-qr-code";
import type { PrintableGraduationCertificateData } from "@/features/graduation/types/graduation.types";
import {
  formatBirthPlaceDateId,
  formatDateId,
} from "@/features/graduation/utils/certificate-helpers";
import { GRADUATION_RESULT_META } from "@/features/graduation/utils/promotion-engine";

interface FormalSklPrintSheetProps {
  data: PrintableGraduationCertificateData;
}

export function FormalSklPrintSheet({
  data,
}: FormalSklPrintSheetProps): React.JSX.Element {
  const issueCity = data.school.city ?? "Karanganyar";
  const issueDate = formatDateId(data.batch.graduationDate);
  const resultLabel = GRADUATION_RESULT_META[data.graduate.result].label.toUpperCase();

  return (
    <article className="mx-auto w-full max-w-[210mm] overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-900 shadow-md print:max-w-none print:overflow-visible print:rounded-none print:border-0 print:shadow-none">
      <div className="h-2 w-full bg-slate-900" />
      <div className="space-y-5 p-8 print:p-2">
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
            {data.school.phone ? ` · Telp ${data.school.phone}` : ""}
          </p>
        </header>

        <div className="text-center">
          <h2 className="text-base font-extrabold tracking-wide uppercase underline">
            Surat Keterangan Lulus (SKL)
          </h2>
          <p className="mt-1 text-xs text-slate-600">
            Nomor: {data.graduate.sklNumber ?? "—"}{" "}
            {data.graduate.diplomaNumber ? `· No. Ijazah: ${data.graduate.diplomaNumber}` : ""}
          </p>
        </div>

        <p className="text-sm leading-relaxed text-slate-700">
          Berdasarkan hasil rapat dewan guru <strong>{data.school.name}</strong> mengenai penetapan
          kelulusan Tahun Ajaran <strong>{data.batch.academicYearName}</strong>, peserta didik di
          bawah ini:
        </p>

        <dl className="grid grid-cols-1 gap-2 rounded-lg border border-slate-200 bg-slate-50/70 p-4 text-sm sm:grid-cols-2">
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
            <dt className="text-xs text-slate-500">Rombel / Keputusan</dt>
            <dd className="font-bold text-slate-900">
              {data.student.className ?? "—"} · DINYATAKAN {resultLabel}
            </dd>
          </div>
        </dl>

        {data.subjects.length > 0 ? (
          <section className="space-y-2">
            <h3 className="text-xs font-extrabold tracking-wide text-slate-800 uppercase">
              Daftar Rekap Nilai Akhir
            </h3>
            <table className="w-full border-collapse border border-slate-300 text-xs">
              <thead>
                <tr className="bg-slate-100 text-left">
                  <th className="border border-slate-300 px-3 py-1.5">No</th>
                  <th className="border border-slate-300 px-3 py-1.5">Mata Pelajaran</th>
                  <th className="border border-slate-300 px-3 py-1.5 text-center">Nilai</th>
                  <th className="border border-slate-300 px-3 py-1.5 text-center">Predikat</th>
                </tr>
              </thead>
              <tbody>
                {data.subjects.map((subj, idx) => (
                  <tr key={subj.code}>
                    <td className="border border-slate-300 px-3 py-1.5">{idx + 1}</td>
                    <td className="border border-slate-300 px-3 py-1.5 font-medium">{subj.name}</td>
                    <td className="border border-slate-300 px-3 py-1.5 text-center">
                      {subj.finalScore ?? "—"}
                    </td>
                    <td className="border border-slate-300 px-3 py-1.5 text-center">
                      {subj.predicate ?? "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        ) : null}

        {data.tkaResults.length > 0 ? (
          <section className="space-y-1.5">
            <h3 className="text-xs font-bold text-slate-700 uppercase">
              Dokumentasi TKA Tambahan (Opsional)
            </h3>
            <div className="flex flex-wrap gap-2 text-xs">
              {data.tkaResults.map((t) => (
                <span key={t.id} className="rounded border border-slate-300 px-2 py-1">
                  {t.subjectName}: <strong>{t.score}</strong>
                </span>
              ))}
            </div>
          </section>
        ) : null}

        <div className="flex flex-col items-end justify-between gap-6 pt-4 sm:flex-row">
          <div className="flex items-center gap-3 rounded-xl border border-slate-300 px-3 py-2 text-[11px] text-slate-600">
            {data.graduate.sklNumber ? (
              <VerificationQrCode value={`/verify/${data.graduate.sklNumber}`} size={56} />
            ) : null}
            <div>
              <p className="font-semibold text-slate-800">Kode Verifikasi QR</p>
              <p className="font-mono">/verify/{data.graduate.sklNumber ?? ""}</p>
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
