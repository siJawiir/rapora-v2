import { PaudLiquidFooter } from "@/features/report-cards/components/print/paud-liquid-footer";
import { PaudLiquidHeader } from "@/features/report-cards/components/print/paud-liquid-header";
import { PaudReportExtras } from "@/features/report-cards/components/print/paud-report-extras";
import { PaudStudentCard } from "@/features/report-cards/components/print/paud-student-card";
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
      <PaudLiquidHeader
        school={data.school}
        period={data.period}
        academicYearName={data.academicYearName}
      />

      <div className="space-y-5 px-7 pt-2 pb-2 print:px-2">
        <PaudStudentCard data={data} />
        <PaudSubjectCards subjects={data.reportCard.subjects} />
        <PaudReportExtras data={data} />
      </div>

      <PaudLiquidFooter
        version={data.reportCard.version}
        verificationCode={data.reportCard.verificationCode}
      />
    </article>
  );
}
