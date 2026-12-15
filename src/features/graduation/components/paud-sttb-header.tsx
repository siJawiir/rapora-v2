import type { PrintableGraduationCertificateData } from "@/features/graduation/types/graduation.types";
import { getSchoolEmblemInitials } from "@/features/graduation/utils/certificate-helpers";

interface PaudSttbHeaderProps {
  school: PrintableGraduationCertificateData["school"];
  academicYearName: string;
}

export function PaudSttbHeader({
  school,
  academicYearName,
}: PaudSttbHeaderProps): React.JSX.Element {
  const emblem = getSchoolEmblemInitials(school.name);

  return (
    <header className="relative overflow-hidden bg-gradient-to-br from-sky-500 via-teal-400 to-emerald-400 px-8 pt-8 pb-16 text-white">
      <svg
        aria-hidden="true"
        viewBox="0 0 800 180"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <circle cx="95" cy="40" r="56" fill="#ffffff" fillOpacity="0.14" />
        <circle cx="695" cy="48" r="28" fill="#fde047" fillOpacity="0.45" />
        <circle cx="742" cy="96" r="16" fill="#fda4af" fillOpacity="0.58" />
        <path
          d="M0,152 C170,122 310,178 475,146 C620,120 720,168 800,144 L800,180 L0,180 Z"
          fill="#ffffff"
        />
      </svg>

      <div className="relative z-10 flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl border-2 border-white/70 bg-white/25 text-xl font-extrabold text-white">
            {emblem}
          </div>
          <div className="min-w-0 space-y-0.5">
            <p className="text-[11px] font-bold tracking-[0.14em] text-amber-100 uppercase">
              Surat Tanda Tamat Belajar · Fase Fondasi PAUD
            </p>
            <h1 className="truncate text-2xl font-extrabold tracking-tight text-white">
              {school.name}
            </h1>
            <p className="truncate text-xs text-white/90">
              {school.foundationName ?? school.governingBody ?? school.address}
              {school.npsn ? ` · NPSN ${school.npsn}` : ""}
            </p>
          </div>
        </div>

        <div className="shrink-0 rounded-2xl bg-white/95 px-4 py-2 text-right text-slate-800 shadow-xs">
          <p className="text-[10px] font-bold tracking-wider text-sky-600 uppercase">
            Tahun Ajaran
          </p>
          <p className="text-sm font-extrabold text-slate-900">{academicYearName}</p>
        </div>
      </div>
    </header>
  );
}
