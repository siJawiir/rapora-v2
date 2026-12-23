import type { PrintableReportCardData } from "@/features/report-cards/types/report-card.types";
import {
  formatBirthPlaceDate,
  getCurriculumLabel,
  getSchoolInitials,
} from "@/features/report-cards/utils/report-print-helpers";

interface FormalReportHeaderProps {
  data: PrintableReportCardData;
}

function buildAddressLine(address: string, city: string | null): string {
  const cleanAddress = address.trim();
  const cleanCity = city?.trim() ?? "";
  if (!cleanCity) return cleanAddress;
  if (cleanAddress.toLowerCase().includes(cleanCity.toLowerCase())) {
    return cleanAddress;
  }
  return cleanAddress ? `${cleanAddress}, ${cleanCity}` : cleanCity;
}

function renderIdentityRow(label: string, value: string): React.JSX.Element {
  return (
    <div className="grid grid-cols-[110px_10px_minmax(0,1fr)] items-baseline">
      <span className="font-bold text-slate-900">{label}</span>
      <span className="text-slate-600">:</span>
      <span className="text-slate-800">{value}</span>
    </div>
  );
}

export function FormalReportHeader({
  data,
}: FormalReportHeaderProps): React.JSX.Element {
  const { reportCard: rc, period, school, classGroup, studentMeta } = data;
  const topAuthority =
    school.foundationName ??
    school.governingBody ??
    (school.isMadrasah ? "Kementerian Agama Republik Indonesia" : null);
  const addressLine = buildAddressLine(school.address, school.city);
  const contactParts = [
    school.phone ? `Telp: ${school.phone}` : null,
    school.email ? `Email: ${school.email}` : null,
    school.npsn ? `NPSN: ${school.npsn}` : null,
  ].filter(Boolean);
  const semesterLabel = data.termType === "GANJIL" ? "Ganjil" : "Genap";

  return (
    <header className="space-y-4">
      <div className="flex items-center justify-center gap-5 border-b-[3px] border-double border-slate-800 pb-3.5 sm:gap-7">
        {school.logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={school.logoUrl}
            alt={school.name}
            className="size-18 shrink-0 object-contain sm:size-20"
          />
        ) : (
          <div className="flex size-18 shrink-0 items-center justify-center rounded-full border-2 border-slate-800 bg-slate-900 text-base font-extrabold tracking-wider text-white sm:size-20">
            {getSchoolInitials(school.name)}
          </div>
        )}

        <div className="min-w-0 space-y-0.5 text-center">
          {topAuthority ? (
            <p className="text-[11px] font-bold tracking-wide text-slate-700 uppercase">
              {topAuthority}
            </p>
          ) : null}
          <h1 className="text-xl font-extrabold tracking-wide text-slate-900 uppercase">
            {school.name}
          </h1>
          {addressLine ? (
            <p className="text-[11px] text-slate-600">{addressLine}</p>
          ) : null}
          {contactParts.length > 0 ? (
            <p className="text-[11px] text-slate-600">{contactParts.join(" | ")}</p>
          ) : null}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-extrabold tracking-wider text-slate-900 uppercase">
            Laporan Hasil Belajar Peserta Didik
          </h2>
          <p className="text-xs text-slate-600">
            {getCurriculumLabel(rc.curriculumType)} · {data.termName}
          </p>
        </div>
        <span className="rounded-md border border-slate-300 bg-slate-100 px-3 py-1 text-xs font-bold text-slate-800">
          {period.name}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-x-10 gap-y-1 border-b border-dashed border-slate-300 pb-3.5 text-xs sm:grid-cols-2 print:grid-cols-2">
        <div className="space-y-1">
          {renderIdentityRow("Nama", rc.fullName)}
          {renderIdentityRow("NIS / NISN", `${rc.nis ?? "-"} / ${rc.nisn ?? "-"}`)}
          {renderIdentityRow("Tahun Ajaran", data.academicYearName)}
          {renderIdentityRow("Semester", semesterLabel)}
        </div>
        <div className="space-y-1">
          {renderIdentityRow("Kelas", classGroup.name)}
          {renderIdentityRow("Fase", classGroup.phase || "-")}
          {renderIdentityRow(
            "Tempat, Tgl Lahir",
            formatBirthPlaceDate(studentMeta.birthPlace, studentMeta.birthDate)
          )}
          {renderIdentityRow("Periode", period.name)}
        </div>
      </div>
    </header>
  );
}
