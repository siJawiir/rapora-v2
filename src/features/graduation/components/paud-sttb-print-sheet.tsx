import { VerificationQrCode } from "@/components/shared/verification-qr-code";
import { PaudSttbHeader } from "@/features/graduation/components/paud-sttb-header";
import type { PrintableGraduationCertificateData } from "@/features/graduation/types/graduation.types";
import {
  formatBirthPlaceDateId,
  formatDateId,
} from "@/features/graduation/utils/certificate-helpers";

interface PaudSttbPrintSheetProps {
  data: PrintableGraduationCertificateData;
}

export function PaudSttbPrintSheet({
  data,
}: PaudSttbPrintSheetProps): React.JSX.Element {
  const issueCity = data.school.city ?? "Karanganyar";
  const issueDate = formatDateId(data.batch.graduationDate);

  return (
    <article className="mx-auto w-full max-w-[210mm] overflow-hidden rounded-3xl border border-sky-200 bg-white text-slate-900 shadow-lg print:max-w-none print:overflow-visible print:rounded-none print:border-0 print:shadow-none">
      <PaudSttbHeader school={data.school} academicYearName={data.batch.academicYearName} />

      <div className="space-y-6 px-8 pt-2 pb-6">
        <div className="rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 via-sky-50 to-emerald-50 p-5 text-center">
          <h2 className="text-lg font-extrabold tracking-wide text-slate-900 uppercase">
            Surat Keterangan Selesai Belajar PAUD
          </h2>
          <p className="mt-1 text-xs font-medium text-slate-600">
            Nomor: {data.graduate.sklNumber ?? "Menunggu Penetapan"}{" "}
            {data.graduate.diplomaNumber ? `· Reg. ${data.graduate.diplomaNumber}` : ""}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-slate-700">
            Kepala <strong>{data.school.name}</strong> menerangkan bahwa anak hebat berikut telah
            mengikuti seluruh rangkaian bermain dan belajar bermakna pada{" "}
            <strong>Fase Fondasi ({data.student.className ?? "Kelompok B"})</strong> dengan penuh
            semangat serta dinyatakan siap melanjutkan ke jenjang Sekolah Dasar.
          </p>
        </div>

        <dl className="grid grid-cols-1 gap-2 rounded-2xl border border-sky-100 bg-sky-50/40 p-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs text-slate-500">Nama Lengkap Anak</dt>
            <dd className="font-bold text-slate-900">{data.student.fullName}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">NIS / NISN</dt>
            <dd className="font-semibold text-slate-800">
              {data.student.nis ?? "—"} / {data.student.nisn ?? "—"}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Tempat, Tanggal Lahir</dt>
            <dd className="font-semibold text-slate-800">
              {formatBirthPlaceDateId(data.student.birthPlace, data.student.birthDate)}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Kelompok / Rencana Sekolah Lanjutan</dt>
            <dd className="font-semibold text-slate-800">
              {data.student.className ?? "TK B"}
              {data.graduate.nextSchool ? ` → ${data.graduate.nextSchool}` : ""}
            </dd>
          </div>
        </dl>

        {data.subjects.length > 0 ? (
          <section className="space-y-2.5">
            <h3 className="text-xs font-extrabold tracking-wider text-sky-700 uppercase">
              Ringkasan Capaian 6 Kemampuan Fondasi &amp; Elemen Pembelajaran
            </h3>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {data.subjects.map((subj) => (
                <div
                  key={subj.code}
                  className="rounded-xl border border-emerald-200/80 bg-emerald-50/35 p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-800">{subj.name}</span>
                    {subj.predicate ? (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                        {subj.predicate}
                      </span>
                    ) : null}
                  </div>
                  {subj.description ? (
                    <p className="mt-1 line-clamp-3 text-[11px] leading-relaxed text-slate-600">
                      {subj.description}
                    </p>
                  ) : null}
                </div>
              ))}
            </div>
          </section>
        ) : null}

        <div className="flex flex-col items-end justify-between gap-6 pt-4 sm:flex-row sm:items-end">
          <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-[11px] text-slate-600">
            {data.graduate.sklNumber ? (
              <VerificationQrCode value={`/verify/${data.graduate.sklNumber}`} size={56} />
            ) : null}
            <div>
              <p className="font-bold text-slate-800">Verifikasi Keaslian Dokumen</p>
              <p className="mt-0.5 font-mono">Kode: {data.graduate.sklNumber ?? "—"}</p>
              <p className="mt-0.5 text-slate-500">
                Cek di /verify/{data.graduate.sklNumber ?? ""}
              </p>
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
            {data.school.principalNip ? (
              <p className="text-[11px] text-slate-500">NIP. {data.school.principalNip}</p>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}
