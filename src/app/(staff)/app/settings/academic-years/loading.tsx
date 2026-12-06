import { PageSkeleton } from "@/components/shared/page-skeleton";

export default function AcademicYearsLoading(): React.JSX.Element {
  return (
    <PageSkeleton
      variant="cards"
      message="Memuat tahun ajaran & semester..."
    />
  );
}
