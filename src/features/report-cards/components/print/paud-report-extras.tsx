import { ReportPrintSignatures } from "@/features/report-cards/components/print/report-print-signatures";
import type { PrintableReportCardData } from "@/features/report-cards/types/report-card.types";
import { emptyToNull } from "@/lib/utils";

interface PaudReportExtrasProps {
  data: PrintableReportCardData;
}

export function PaudReportExtras({
  data,
}: PaudReportExtrasProps): React.JSX.Element {
  const { reportCard: rc, period, school, classGroup } = data;
  const homeroomNote =
    emptyToNull(rc.homeroomNote) ??
    "Ananda menunjukkan semangat belajar, rasa ingin tahu, dan keceriaan yang baik bersama teman-teman.";

  return (
    <div className="space-y-4 print:space-y-5">
      {rc.cocurricularDescription ? (
        <section className="report-print-avoid-break space-y-2 rounded-2xl border-2 border-teal-200 bg-gradient-to-br from-teal-50/90 to-emerald-50/40 p-4">
          <h2 className="text-xs font-extrabold tracking-wide text-teal-900 uppercase">
            B. Projek &amp; Kebiasaan Positif Anak
          </h2>
          <p className="text-xs leading-relaxed text-slate-700">
            {rc.cocurricularDescription}
          </p>
        </section>
      ) : null}

      <section className="report-print-avoid-break grid grid-cols-1 gap-3 sm:grid-cols-2 print:grid-cols-2">
        <div className="space-y-2 rounded-2xl border-2 border-violet-200 bg-gradient-to-br from-violet-50/80 to-fuchsia-50/40 p-4">
          <h2 className="text-xs font-extrabold tracking-wide text-violet-900 uppercase">
            {rc.cocurricularDescription ? "C." : "B."} Kegiatan Ekstrakurikuler
          </h2>
          {rc.extracurriculars.length === 0 ? (
            <p className="text-xs text-slate-600">
              Belum mengikuti kegiatan ekstrakurikuler tambahan semester ini.
            </p>
          ) : (
            <div className="space-y-1.5 text-xs text-slate-700">
              {rc.extracurriculars.map((ex) => (
                <p key={ex.id}>
                  <strong className="font-bold text-violet-950">{ex.name}</strong>{" "}
                  ({ex.predicate})
                  {ex.description ? ` — ${ex.description}` : ""}
                </p>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-2.5 rounded-2xl border-2 border-sky-200 bg-gradient-to-br from-sky-50/80 to-cyan-50/40 p-4">
          <h2 className="text-xs font-extrabold tracking-wide text-sky-900 uppercase">
            {rc.cocurricularDescription ? "D." : "C."} Rekap Kehadiran Anak
          </h2>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-2 py-2">
              <p className="text-base font-extrabold text-amber-700 tabular-nums">
                {rc.sickDays ?? 0}
              </p>
              <p className="text-[10px] font-bold text-amber-900">Sakit (Hari)</p>
            </div>
            <div className="rounded-xl border border-sky-200 bg-sky-50 px-2 py-2">
              <p className="text-base font-extrabold text-sky-700 tabular-nums">
                {rc.permitDays ?? 0}
              </p>
              <p className="text-[10px] font-bold text-sky-900">Izin (Hari)</p>
            </div>
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-2 py-2">
              <p className="text-base font-extrabold text-rose-700 tabular-nums">
                {rc.absentDays ?? 0}
              </p>
              <p className="text-[10px] font-bold text-rose-900">Alpa (Hari)</p>
            </div>
          </div>
        </div>
      </section>

      <section className="report-print-avoid-break relative overflow-hidden rounded-2xl border-2 border-amber-200 bg-gradient-to-r from-amber-50 via-orange-50/70 to-rose-50/60 p-4 pl-5">
        <span className="absolute inset-y-3 left-2 w-1.5 rounded-full bg-gradient-to-b from-amber-400 via-orange-400 to-rose-400" />
        <h2 className="text-xs font-extrabold tracking-wide text-amber-950 uppercase">
          Pesan Hangat Guru / Wali Kelas
        </h2>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
          {homeroomNote}
        </p>
      </section>

      <ReportPrintSignatures
        schoolName={school.name}
        issuePlace={period.issuePlace}
        issueDate={period.issueDate}
        homeroomStaffName={classGroup.homeroomStaffName}
        homeroomStaffNip={classGroup.homeroomStaffNip}
        principalName={school.principalName}
        principalNip={school.principalNip}
      />
    </div>
  );
}
