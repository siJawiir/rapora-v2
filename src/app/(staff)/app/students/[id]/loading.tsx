import { PageSkeleton } from "@/components/shared/page-skeleton";

export default function StudentDetailLoading(): React.JSX.Element {
  return (
    <PageSkeleton variant="detail" message="Memuat detail siswa & wali..." />
  );
}
