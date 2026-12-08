import { PageSkeleton } from "@/components/shared/page-skeleton";

export default function MessagesLoading(): React.JSX.Element {
  return <PageSkeleton variant="table" message="Memuat pengumuman dan pesan..." />;
}
