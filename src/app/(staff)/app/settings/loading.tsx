import { PageSkeleton } from "@/components/shared/page-skeleton";

export default function SettingsLoading(): React.JSX.Element {
  return <PageSkeleton variant="cards" message="Memuat menu pengaturan..." />;
}
