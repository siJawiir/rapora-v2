import { PageSkeleton } from "@/components/shared/page-skeleton";

export default function StaffLoading(): React.JSX.Element {
  return <PageSkeleton variant="table" message="Memuat data guru & staf..." />;
}
