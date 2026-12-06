import { PageSkeleton } from "@/components/shared/page-skeleton";

export default function PortalLoading(): React.JSX.Element {
  return (
    <PageSkeleton variant="dashboard" message="Memuat portal orang tua..." />
  );
}
