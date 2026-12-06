import { PageSkeleton } from "@/components/shared/page-skeleton";

export default function StudentsLoading(): React.JSX.Element {
  return <PageSkeleton variant="table" message="Memuat data siswa..." />;
}
