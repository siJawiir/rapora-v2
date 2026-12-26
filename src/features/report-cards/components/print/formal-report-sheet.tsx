import { FormalReportExtras } from "@/features/report-cards/components/print/formal-report-extras";
import { FormalReportHeader } from "@/features/report-cards/components/print/formal-report-header";
import { ReportPrintSubjects } from "@/features/report-cards/components/report-print-subjects";
import type { PrintableReportCardData } from "@/features/report-cards/types/report-card.types";

interface FormalReportSheetProps {
  data: PrintableReportCardData;
}

export function FormalReportSheet({
  data,
}: FormalReportSheetProps): React.JSX.Element {
  const isK13 = data.reportCard.curriculumType === "KURIKULUM_2013";

  return (
    <article className="mx-auto w-full max-w-[210mm] overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-900 shadow-md print:max-w-none print:overflow-visible print:rounded-none print:border-0 print:shadow-none">
      <div className="h-2 w-full bg-slate-900" />
      <div className="space-y-5 p-7 print:p-0 print:pt-2">
        <FormalReportHeader data={data} />

        <section className="space-y-2">
          <h3 className="text-xs font-extrabold tracking-wide text-slate-800 uppercase">
            A. Capaian Akademik Mata Pelajaran
          </h3>
          <ReportPrintSubjects
            subjects={data.reportCard.subjects}
            isK13={isK13}
          />
        </section>

        <section className="report-print-closing-page print:pt-2">
          <FormalReportExtras data={data} />
        </section>
      </div>
    </article>
  );
}
