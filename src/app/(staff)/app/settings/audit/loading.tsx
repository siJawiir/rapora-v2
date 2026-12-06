import { PageSkeleton } from "@/components/shared/page-skeleton";

export default function AuditLoading(): React.JSX.Element {
  return <PageSkeleton variant="table" message="Memuat log audit..." />;
}
