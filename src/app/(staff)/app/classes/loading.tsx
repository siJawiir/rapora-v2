import { PageSkeleton } from "@/components/shared/page-skeleton";

export default function ClassesLoading(): React.JSX.Element {
  return <PageSkeleton variant="cards" message="Memuat daftar rombel..." />;
}
