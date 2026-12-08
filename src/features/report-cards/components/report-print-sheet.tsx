import { FormalReportSheet } from "@/features/report-cards/components/print/formal-report-sheet";
import { PaudReportSheet } from "@/features/report-cards/components/print/paud-report-sheet";
import type { PrintableReportCardData } from "@/features/report-cards/types/report-card.types";
import { isEarlyChildhoodLevel } from "@/features/report-cards/utils/report-print-helpers";

interface ReportPrintSheetProps {
  data: PrintableReportCardData;
}

export function ReportPrintSheet({
  data,
}: ReportPrintSheetProps): React.JSX.Element {
  if (isEarlyChildhoodLevel(data.school.level, data.classGroup.phase)) {
    return <PaudReportSheet data={data} />;
  }

  return <FormalReportSheet data={data} />;
}
