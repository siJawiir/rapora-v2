import type { PrintableReportCardData } from "@/features/report-cards/types/report-card.types";
import { getSchoolInitials } from "@/features/report-cards/utils/report-print-helpers";

interface PaudLiquidHeaderProps {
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
    <div className="grid grid-cols-[96px_10px_minmax(0,1fr)] items-baseline">
      <span className="font-bold text-slate-900">{label}</span>
      <span className="text-slate-700">:</span>
      <span className="font-medium text-slate-800">{value}</span>
    </div>
  );
}

export function PaudLiquidHeader({
  data,
}: PaudLiquidHeaderProps): React.JSX.Element {
  const { reportCard: rc, school, classGroup, studentMeta } = data;
  const topAuthority = school.foundationName ?? school.governingBody;
  const addressLine = buildAddressLine(school.address, school.city);
  const contactParts = [
    school.phone ? `Telp: ${school.phone}` : null,
    school.email ? `Email: ${school.email}` : null,
  ].filter(Boolean);

  const heightLabel =
    studentMeta.heightCm !== null ? `${studentMeta.heightCm} cm` : "- cm";
  const weightLabel =
    studentMeta.weightKg !== null ? `${studentMeta.weightKg} kg` : "- kg";
  const semesterLabel = data.termType === "GANJIL" ? "Ganjil" : "Genap";
  const phaseLabel =
    classGroup.phase === "FONDASI" ? "Fondasi" : (classGroup.phase || "-");

  return (
    <div>
      <header className="relative overflow-hidden bg-gradient-to-r from-sky-500 via-cyan-500 to-teal-400 px-7 pt-6 pb-14 text-white">
        <svg
          aria-hidden="true"
          viewBox="0 0 800 180"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <defs>
            <linearGradient id="paudRightWave" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#67e8f9" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#6ee7b7" stopOpacity="0.55" />
            </linearGradient>
          </defs>
          <circle cx="64" cy="34" r="56" fill="#ffffff" fillOpacity="0.14" />
          <path
            d="M590,-10 C665,24 720,4 820,42 L820,180 L555,180 C575,112 560,46 590,-10 Z"
            fill="url(#paudRightWave)"
          />
          <circle cx="742" cy="54" r="30" fill="#fef08a" fillOpacity="0.30" />
          <circle cx="742" cy="54" r="18" fill="#fde047" fillOpacity="0.92" />
          <circle cx="772" cy="102" r="8" fill="#fda4af" fillOpacity="0.95" />
          <circle cx="688" cy="108" r="5" fill="#ffffff" fillOpacity="0.75" />
          <circle cx="48" cy="110" r="6" fill="#ffffff" fillOpacity="0.55" />
          <path
            d="M0,145 C140,105 260,175 410,140 C560,105 680,168 800,128 L800,180 L0,180 Z"
            fill="#ffffff"
            fillOpacity="0.30"
          />
          <path
            d="M0,156 C165,126 300,178 465,148 C610,122 715,168 800,145 L800,180 L0,180 Z"
            fill="#ffffff"
          />
        </svg>

        <div className="relative z-10 flex items-center justify-center gap-5">
          <div className="flex size-18 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white/80 bg-white/95 p-1.5 shadow-sm sm:size-20">
            {school.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={school.logoUrl}
                alt={school.name}
                className="size-full object-contain"
              />
            ) : (
              <span className="text-lg font-extrabold tracking-tight text-teal-700">
                {getSchoolInitials(school.name)}
              </span>
            )}
          </div>

          <div className="min-w-0 space-y-0.5 text-center">
            {topAuthority ? (
              <p className="text-xs font-bold tracking-wide text-amber-100 sm:text-sm">
                {topAuthority}
              </p>
            ) : null}
            <h1 className="text-xl font-extrabold tracking-tight text-white drop-shadow-2xs sm:text-2xl">
              {school.name}
            </h1>
            {addressLine ? (
              <p className="text-[11px] leading-snug text-white/95">{addressLine}</p>
            ) : null}
            {contactParts.length > 0 ? (
              <p className="text-[11px] leading-snug text-white/90">
                {contactParts.join(" | ")}
              </p>
            ) : null}
          </div>
        </div>
      </header>

      <section className="report-print-avoid-break relative z-10 mx-7 mt-2 mb-2 grid grid-cols-1 gap-x-10 gap-y-1 rounded-2xl border-2 border-sky-200 bg-gradient-to-r from-sky-50 via-amber-50/70 to-rose-50 px-5 py-3.5 text-xs sm:grid-cols-2 print:mx-2 print:grid-cols-2">
        <div className="space-y-1">
          {renderIdentityRow("Nama", rc.fullName)}
          {renderIdentityRow("NIS", rc.nis ?? "-")}
          {renderIdentityRow("Tahun Ajaran", data.academicYearName)}
          {renderIdentityRow("Semester", semesterLabel)}
        </div>
        <div className="space-y-1">
          {renderIdentityRow("Kelas", classGroup.name)}
          {renderIdentityRow("Fase", phaseLabel)}
          {renderIdentityRow("Tinggi Badan", heightLabel)}
          {renderIdentityRow("Berat Badan", weightLabel)}
        </div>
      </section>
    </div>
  );
}
