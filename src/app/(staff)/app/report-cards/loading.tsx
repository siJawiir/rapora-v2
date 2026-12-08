import { PageSkeleton } from "@/components/shared/page-skeleton";

export default function ReportCardsLoading(): React.JSX.Element {
  return <PageSkeleton variant="table" message="Memuat workspace rapor digital..." />;
}
