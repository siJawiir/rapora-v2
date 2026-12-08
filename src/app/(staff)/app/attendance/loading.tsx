import { PageSkeleton } from "@/components/shared/page-skeleton";

export default function AttendanceLoading(): React.JSX.Element {
  return <PageSkeleton variant="table" message="Memuat data absensi kelas..." />;
}
