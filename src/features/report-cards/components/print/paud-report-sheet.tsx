import { PaudLiquidFooter } from "@/features/report-cards/components/print/paud-liquid-footer";
import { PaudLiquidHeader } from "@/features/report-cards/components/print/paud-liquid-header";
import { PaudReportExtras } from "@/features/report-cards/components/print/paud-report-extras";
import { PaudSubjectCards } from "@/features/report-cards/components/print/paud-subject-cards";
import type { PrintableReportCardData } from "@/features/report-cards/types/report-card.types";

interface PaudReportSheetProps {
  data: PrintableReportCardData;
}

export function PaudReportSheet({
  data,
}: PaudReportSheetProps): React.JSX.Element {
  return (
    <article className="mx-auto w-full max-w-[210mm] overflow-hidden rounded-3xl border border-sky-200 bg-white text-slate-900 shadow-lg print:max-w-none print:overflow-visible print:rounded-none print:border-0 print:shadow-none">
      <PaudLiquidHeader data={data} />

      <div className="px-7 pt-2 pb-4 print:px-2 print:pb-0">
        <PaudSubjectCards subjects={data.reportCard.subjects} />
      </div>

      <section className="report-print-closing-page">
        <div className="px-7 pt-2 print:px-2 print:pt-1">
          <PaudReportExtras data={data} />
        </div>
        <PaudLiquidFooter
          version={data.reportCard.version}
          verificationCode={data.reportCard.verificationCode}
        />
      </section>
    </article>
  );
}
