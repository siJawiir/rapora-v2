import { PageSkeleton } from "@/components/shared/page-skeleton";

export default function TeachingLoading(): React.JSX.Element {
  return <PageSkeleton variant="cards" message="Memuat kelas dan penugasan..." />;
}
