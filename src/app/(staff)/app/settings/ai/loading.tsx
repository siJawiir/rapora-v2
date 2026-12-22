import { PageSkeleton } from "@/components/shared/page-skeleton";

export default function AiSettingsLoading(): React.JSX.Element {
  return (
    <PageSkeleton
      variant="form"
      message="Memuat pengaturan & kuota AI..."
    />
  );
}
