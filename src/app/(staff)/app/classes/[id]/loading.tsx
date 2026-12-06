import { PageSkeleton } from "@/components/shared/page-skeleton";

export default function ClassDetailLoading(): React.JSX.Element {
  return <PageSkeleton variant="detail" message="Memuat detail rombel..." />;
}
