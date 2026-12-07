import { PageSkeleton } from "@/components/shared/page-skeleton";

export default function RolesSettingsLoading(): React.JSX.Element {
  return (
    <PageSkeleton variant="split-list" message="Memuat peran & hak akses..." />
  );
}
