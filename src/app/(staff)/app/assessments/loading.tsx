import { PageSkeleton } from "@/components/shared/page-skeleton";

export default function AssessmentsLoading(): React.JSX.Element {
  return <PageSkeleton variant="table" message="Memuat gradebook dan asesmen..." />;
}
