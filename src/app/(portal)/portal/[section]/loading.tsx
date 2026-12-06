import { PageSkeleton } from "@/components/shared/page-skeleton";

export default function PortalSectionLoading(): React.JSX.Element {
  return (
    <PageSkeleton variant="detail" message="Memuat halaman portal..." />
  );
}
