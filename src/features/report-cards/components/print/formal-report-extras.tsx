import { FormalReportActivities } from "@/features/report-cards/components/print/formal-report-activities";
import { ReportPrintSignatures } from "@/features/report-cards/components/print/report-print-signatures";
import type { PrintableReportCardData } from "@/features/report-cards/types/report-card.types";
import { emptyToNull } from "@/lib/utils";

interface FormalReportExtrasProps {
  data: PrintableReportCardData;
}

export function FormalReportExtras({
  data,
}: FormalReportExtrasProps): React.JSX.Element {
  const { reportCard: rc, period, school, classGroup } = data;
  const hasAttitude =
    Boolean(rc.spiritualDescription) || Boolean(rc.socialDescription);
  const note =
    emptyToNull(rc.homeroomNote) ??
    "Terus pertahankan ketekunan belajar, kedisiplinan, dan sikap positif di sekolah maupun di rumah.";

  return (
    <div className="flex flex-1 flex-col justify-between gap-4">
      <div className="space-y-4">
        {hasAttitude ? (
          <section className="report-print-avoid-break space-y-1.5">
            <h3 className="text-xs font-extrabold tracking-wide text-slate-800 uppercase">
              Sikap Spiritual &amp; Sosial
            </h3>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 print:grid-cols-2">
              <div className="rounded-lg border border-slate-300 bg-slate-50/60 p-3 text-xs">
                <p className="font-bold text-slate-800">
                  Spiritual {rc.spiritualPredicate ? `(${rc.spiritualPredicate})` : ""}
                </p>
                <p className="mt-1 leading-relaxed text-slate-700">
                  {rc.spiritualDescription ?? "—"}
                </p>
              </div>
              <div className="rounded-lg border border-slate-300 bg-slate-50/60 p-3 text-xs">
                <p className="font-bold text-slate-800">
                  Sosial {rc.socialPredicate ? `(${rc.socialPredicate})` : ""}
                </p>
                <p className="mt-1 leading-relaxed text-slate-700">
                  {rc.socialDescription ?? "—"}
                </p>
              </div>
            </div>
          </section>
        ) : null}

        {rc.cocurricularDescription ? (
          <section className="report-print-avoid-break space-y-1.5">
            <h3 className="text-xs font-extrabold tracking-wide text-slate-800 uppercase">
              B. Kokurikuler / Projek Penguatan Profil
            </h3>
            <p className="rounded-lg border border-slate-300 border-l-[3px] border-l-slate-800 bg-slate-50/60 p-3 text-xs leading-relaxed text-slate-700">
              {rc.cocurricularDescription}
            </p>
          </section>
        ) : null}

        <FormalReportActivities
          extracurriculars={rc.extracurriculars}
          sickDays={rc.sickDays}
          permitDays={rc.permitDays}
          absentDays={rc.absentDays}
          hasCocurricular={Boolean(rc.cocurricularDescription)}
        />

        <section className="report-print-avoid-break space-y-1.5">
          <h3 className="text-xs font-extrabold tracking-wide text-slate-800 uppercase">
            {rc.cocurricularDescription ? "E." : "D."} Catatan Wali Kelas
          </h3>
          <p className="rounded-lg border border-slate-300 bg-slate-50/60 p-3 text-xs leading-relaxed text-slate-700">
            {note}
          </p>
        </section>
      </div>

      <ReportPrintSignatures
        schoolName={school.name}
        issuePlace={period.issuePlace}
        issueDate={period.issueDate}
        homeroomStaffName={classGroup.homeroomStaffName}
        homeroomStaffNip={classGroup.homeroomStaffNip}
        principalName={school.principalName}
        principalNip={school.principalNip}
        verificationCode={rc.verificationCode}
        version={rc.version}
      />
    </div>
  );
}
