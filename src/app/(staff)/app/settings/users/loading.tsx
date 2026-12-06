import { PageSkeleton } from "@/components/shared/page-skeleton";

export default function UsersSettingsLoading(): React.JSX.Element {
  return (
    <PageSkeleton
      variant="split-list"
      message="Memuat pengguna & undangan..."
    />
  );
}
