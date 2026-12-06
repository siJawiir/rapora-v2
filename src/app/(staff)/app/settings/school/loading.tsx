import { PageSkeleton } from "@/components/shared/page-skeleton";

export default function SchoolSettingsLoading(): React.JSX.Element {
  return <PageSkeleton variant="form" message="Memuat profil sekolah..." />;
}
