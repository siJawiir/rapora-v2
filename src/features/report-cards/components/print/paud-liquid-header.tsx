import type { PrintableReportCardData } from "@/features/report-cards/types/report-card.types";
import { getSchoolInitials } from "@/features/report-cards/utils/report-print-helpers";

interface PaudLiquidHeaderProps {
  school: PrintableReportCardData["school"];
  period: PrintableReportCardData["period"];
  academicYearName: string;
}

export function PaudLiquidHeader({
  school,
  period,
  academicYearName,
}: PaudLiquidHeaderProps): React.JSX.Element {
  const emblem = getSchoolInitials(school.name);
  const subtitle = [school.foundationName ?? school.governingBody, school.address]
    .filter(Boolean)
    .join(" · ");

  return (
    <header className="relative overflow-hidden bg-gradient-to-br from-sky-500 via-teal-400 to-emerald-400 px-7 pt-7 pb-14 text-white">
      <svg
        aria-hidden="true"
        viewBox="0 0 800 180"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id="paudTopBlob" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.45" />
            <stop offset="50%" stopColor="#fb7185" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#a78bfa" stopOpacity="0.35" />
          </linearGradient>
        </defs>
        <path
          d="M500,-20 C610,20 710,10 820,65 L820,180 L380,180 C430,115 445,35 500,-20 Z"
          fill="url(#paudTopBlob)"
        />
        <circle cx="92" cy="36" r="54" fill="#ffffff" fillOpacity="0.14" />
        <circle cx="685" cy="52" r="24" fill="#fde047" fillOpacity="0.48" />
        <circle cx="745" cy="96" r="14" fill="#fda4af" fillOpacity="0.65" />
        <circle cx="620" cy="112" r="10" fill="#ffffff" fillOpacity="0.35" />
        <path
          d="M0,145 C140,105 260,175 410,140 C560,105 680,168 800,128 L800,180 L0,180 Z"
          fill="#ffffff"
          fillOpacity="0.28"
        />
        <path
          d="M0,156 C165,126 300,178 465,148 C610,122 715,168 800,145 L800,180 L0,180 Z"
          fill="#ffffff"
        />
      </svg>

      <div className="relative z-10 flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl border-2 border-white/70 bg-white/25 text-lg font-extrabold tracking-tight text-white shadow-sm backdrop-blur-xs">
            {emblem}
          </div>
          <div className="min-w-0 space-y-0.5">
            <p className="text-[11px] font-bold tracking-[0.14em] text-amber-100 uppercase">
              Laporan Perkembangan Anak Didik
            </p>
            <h1 className="truncate text-xl font-extrabold tracking-tight text-white">
              {school.name}
            </h1>
            <p className="truncate text-[11px] text-white/90">
              {subtitle}
              {school.npsn ? ` · NPSN ${school.npsn}` : ""}
            </p>
          </div>
        </div>

        <div className="shrink-0 rounded-2xl border border-white/60 bg-white/95 px-3.5 py-2 text-right text-slate-800 shadow-xs">
          <p className="text-[10px] font-bold tracking-wider text-sky-600 uppercase">
            {academicYearName}
          </p>
          <p className="text-xs font-extrabold text-slate-900">{period.name}</p>
        </div>
      </div>
    </header>
  );
}
