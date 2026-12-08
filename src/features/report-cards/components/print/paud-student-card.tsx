import type { PrintableReportCardData } from "@/features/report-cards/types/report-card.types";
import { formatBirthPlaceDate } from "@/features/report-cards/utils/report-print-helpers";
import { getInitials } from "@/lib/utils";

interface PaudStudentCardProps {
  data: PrintableReportCardData;
}

export function PaudStudentCard({
  data,
}: PaudStudentCardProps): React.JSX.Element {
  const { reportCard: rc, classGroup, studentMeta, termName, academicYearName } = data;
  const isGirl = rc.gender === "P";
  const avatarTone = isGirl
    ? "from-rose-400 to-amber-400"
    : "from-sky-500 to-emerald-400";
  const birthInfo = formatBirthPlaceDate(
    studentMeta.birthPlace,
    studentMeta.birthDate
  );

  return (
    <section className="report-print-avoid-break relative overflow-hidden rounded-2xl border-2 border-sky-200 bg-gradient-to-r from-sky-50 via-amber-50/70 to-rose-50 p-4">
      <div className="flex flex-wrap items-center gap-4">
        <div
          className={`flex size-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${avatarTone} text-base font-extrabold text-white shadow-xs`}
        >
          {getInitials(rc.fullName)}
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-extrabold text-slate-900">
              {rc.fullName}
            </h2>
            {studentMeta.nickname ? (
              <span className="rounded-full bg-amber-200/80 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                Panggilan: {studentMeta.nickname}
              </span>
            ) : null}
          </div>
          <p className="text-xs font-semibold text-sky-700">
            Kelompok {classGroup.name} ({classGroup.gradeLevelName}) · Fase {classGroup.phase}
          </p>
        </div>
      </div>

      <dl className="mt-3.5 grid grid-cols-2 gap-x-6 gap-y-2 border-t border-sky-200/70 pt-3 text-xs sm:grid-cols-3">
        <div>
          <dt className="text-[10px] font-bold tracking-wide text-slate-500 uppercase">
            NIS / NISN
          </dt>
          <dd className="font-semibold text-slate-800 tabular-nums">
            {rc.nis ?? "—"} / {rc.nisn ?? "—"}
          </dd>
        </div>
        <div>
          <dt className="text-[10px] font-bold tracking-wide text-slate-500 uppercase">
            Tempat, Tanggal Lahir
          </dt>
          <dd className="font-semibold text-slate-800">{birthInfo}</dd>
        </div>
        <div>
          <dt className="text-[10px] font-bold tracking-wide text-slate-500 uppercase">
            Semester
          </dt>
          <dd className="font-semibold text-slate-800">
            {termName} · {academicYearName}
          </dd>
        </div>
      </dl>
    </section>
  );
}
