import { PageSkeleton } from "@/components/shared/page-skeleton";

export default function CurriculumLoading(): React.JSX.Element {
  return <PageSkeleton variant="table" message="Memuat master kurikulum..." />;
}
