import { PageSkeleton } from "@/components/shared/page-skeleton";

export default function AppDashboardLoading(): React.JSX.Element {
  return (
    <PageSkeleton variant="dashboard" message="Memuat ringkasan dasbor..." />
  );
}
