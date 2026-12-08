import { PageSkeleton } from "@/components/shared/page-skeleton";

export default function TeachingDetailLoading(): React.JSX.Element {
  return <PageSkeleton variant="detail" message="Memuat detail kelas mengajar..." />;
}
