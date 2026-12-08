import { PageSkeleton } from "@/components/shared/page-skeleton";

export default function PrintReportCardLoading(): React.JSX.Element {
  return <PageSkeleton variant="detail" message="Memuat pratinjau cetak rapor..." />;
}
