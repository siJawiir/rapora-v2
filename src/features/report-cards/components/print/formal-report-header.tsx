import type { PrintableReportCardData } from "@/features/report-cards/types/report-card.types";
import {
  formatBirthPlaceDate,
  getCurriculumLabel,
  getSchoolInitials,
} from "@/features/report-cards/utils/report-print-helpers";

interface FormalReportHeaderProps {
  data: PrintableReportCardData;
}

export function FormalReportHeader({
  data,
}: FormalReportHeaderProps): React.JSX.Element {
  const { reportCard: rc, period, school, classGroup, studentMeta } = data;
  const topAuthority =
    school.foundationName ??
    school.governingBody ??
    (school.isMadrasah ? "Kementerian Agama Republik Indonesia" : null);
  const contactLine = [
    school.npsn ? `NPSN ${school.npsn}` : null,
    school.accreditation ? `Akreditasi ${school.accreditation}` : null,
    school.phone ? `Telp. ${school.phone}` : null,
    school.email,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <header className="space-y-4">
      <div className="flex items-center gap-4 border-b-[3px] border-double border-slate-800 pb-3.5">
        <div className="flex size-14 shrink-0 items-center justify-center rounded-lg border-2 border-slate-800 bg-slate-900 text-base font-extrabold tracking-wider text-white">
          {getSchoolInitials(school.name)}
        </div>

        <div className="min-w-0 flex-1">
          {topAuthority ? (
            <p className="text-[10px] font-bold tracking-[0.16em] text-slate-600 uppercase">
              {topAuthority}
            </p>
          ) : null}
          <h1 className="text-lg font-extrabold tracking-wide text-slate-900 uppercase">
            {school.name}
          </h1>
          <p className="text-[11px] text-slate-600">
            {school.address}
            {school.city ? `, ${school.city}` : ""}
          </p>
          {contactLine ? (
            <p className="text-[10px] text-slate-500">{contactLine}</p>
          ) : null}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-extrabold tracking-wider text-slate-900 uppercase">
            Laporan Hasil Belajar Peserta Didik
          </h2>
          <p className="text-xs text-slate-600">
            {getCurriculumLabel(rc.curriculumType)} · {data.termName} · {data.academicYearName}
          </p>
        </div>

        <span className="rounded-md border border-slate-300 bg-slate-100 px-3 py-1 text-xs font-bold text-slate-800">
          {period.name}
        </span>
      </div>

      <dl className="grid grid-cols-1 gap-x-8 gap-y-1.5 rounded-lg border border-slate-200 bg-slate-50/90 px-4 py-3 text-xs sm:grid-cols-2">
        <div className="flex justify-between gap-3 border-b border-slate-200/70 pb-1 sm:border-b-0 sm:pb-0">
          <dt className="text-slate-500">Nama Peserta Didik</dt>
          <dd className="text-right font-bold text-slate-900">{rc.fullName}</dd>
        </div>
        <div className="flex justify-between gap-3 border-b border-slate-200/70 pb-1 sm:border-b-0 sm:pb-0">
          <dt className="text-slate-500">Kelas / Fase</dt>
          <dd className="text-right font-bold text-slate-900">
            {classGroup.name} ({classGroup.gradeLevelName}) · Fase {classGroup.phase}
          </dd>
        </div>
        <div className="flex justify-between gap-3 border-b border-slate-200/70 pb-1 sm:border-b-0 sm:pb-0">
          <dt className="text-slate-500">NIS / NISN</dt>
          <dd className="text-right font-semibold text-slate-800 tabular-nums">
            {rc.nis ?? "—"} / {rc.nisn ?? "—"}
          </dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-slate-500">Tempat, Tanggal Lahir</dt>
          <dd className="text-right font-semibold text-slate-800">
            {formatBirthPlaceDate(studentMeta.birthPlace, studentMeta.birthDate)}
          </dd>
        </div>
      </dl>
    </header>
  );
}
