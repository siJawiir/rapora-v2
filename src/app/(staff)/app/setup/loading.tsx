import { PageSkeleton } from "@/components/shared/page-skeleton";

export default function SetupLoading(): React.JSX.Element {
  return <PageSkeleton variant="form" message="Memuat pengaturan awal..." />;
}
