import { CalendarCheck2 } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/feedback/empty-state";
import { PortalPageHeader } from "@/components/portal/portal-page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AttendanceWorkspace } from "@/features/attendance/components/attendance-workspace";
import { getAttendancePageData } from "@/features/attendance/repositories/attendance.repository";
import {
  getTodayDateKey,
  isValidDateKey,
} from "@/features/attendance/utils/attendance-helpers";
import { requirePagePermission } from "@/server/authz/guards";
import {
  canApproveClassLeave,
  canWriteClassAttendance,
  hasPermission,
  PERMISSIONS,
} from "@/server/authz/permissions";
import { getActivePeriodContext } from "@/server/context/active-period";

export const dynamic = "force-dynamic";

function resolveTab(raw?: string): "daily" | "leaves" | "recap" {
  if (raw === "leaves") return "leaves";
  if (raw === "recap") return "recap";
  return "daily";
}

export default async function AttendancePage({
  searchParams,
}: {
  searchParams: Promise<{
    classId?: string;
    date?: string;
    month?: string;
    tab?: string;
  }>;
}): Promise<React.JSX.Element> {
  const ctx = await requirePagePermission([
    PERMISSIONS.ATTENDANCE_READ,
    PERMISSIONS.ATTENDANCE_WRITE_OWN,
    PERMISSIONS.ATTENDANCE_MANAGE,
  ]);
  const query = await searchParams;
  const periodCtx = await getActivePeriodContext(ctx.schoolId);

  if (!periodCtx.activeAcademicYear) {
    return (
      <div className="space-y-4 sm:space-y-5">
        <PortalPageHeader
          title="Absensi Harian & Izin Online"
          description="Atur tahun ajaran terlebih dahulu sebelum mencatat kehadiran siswa."
        />
        <EmptyState
          icon={<CalendarCheck2 className="size-6" />}
          title="Belum ada tahun ajaran aktif"
          description="Buka Wizard Setup atau Pengaturan Tahun Ajaran untuk mengaktifkan semester berjalan."
          action={
            <Button render={<Link href="/app/setup" />}>Buka Wizard Setup</Button>
          }
        />
      </div>
    );
  }

  const todayKey = getTodayDateKey();
  const dateKey = isValidDateKey(query.date) ? query.date : todayKey;
  const monthKey = query.month ?? dateKey.slice(0, 7);
  const activeTab = resolveTab(query.tab);

  const canReadAll =
    hasPermission(ctx, PERMISSIONS.ATTENDANCE_READ) ||
    hasPermission(ctx, PERMISSIONS.ATTENDANCE_MANAGE) ||
    hasPermission(ctx, PERMISSIONS.CLASS_READ);

  const startYearPart = Number(
    periodCtx.activeAcademicYear.name.slice(0, 4)
  );
  const academicStartYear = Number.isFinite(startYearPart)
    ? startYearPart
    : new Date().getFullYear();

  const data = await getAttendancePageData({
    schoolId: ctx.schoolId,
    academicYearId: periodCtx.activeAcademicYear.id,
    academicStartYear,
    selectedClassGroupId: query.classId,
    dateKey,
    monthKey,
    activeTab,
    homeroomClassGroupIds: ctx.homeroomClassGroupIds ?? [],
    canReadAll,
  });

  if (data.classGroups.length === 0) {
    return (
      <div className="space-y-4 sm:space-y-5">
        <PortalPageHeader
          title="Absensi Harian & Izin Online"
          description={`Tahun Ajaran ${periodCtx.activeAcademicYear.name}`}
        />
        <EmptyState
          icon={<CalendarCheck2 className="size-6" />}
          title="Belum ada rombel untuk diisi absensinya"
          description="Pastikan rombel sudah dibuat dan wali kelas telah ditetapkan di menu Rombel & Penugasan."
          action={
            <Button render={<Link href="/app/classes" />}>
              Kelola Rombel
            </Button>
          }
        />
      </div>
    );
  }

  const activeClassId = data.activeClassGroup?.id ?? "";
  const canWrite = canWriteClassAttendance(ctx, activeClassId);
  const canApproveLeave = canApproveClassLeave(ctx, activeClassId);

  return (
    <div className="space-y-4 sm:space-y-5">
      <PortalPageHeader
        title="Absensi Harian & Izin Online"
        description={`Catat kehadiran siswa per rombel dengan mode 1-tap default Hadir (${periodCtx.activeAcademicYear.name}).`}
        badge={<Badge variant="default">{data.classGroups.length} Rombel</Badge>}
      />

      <AttendanceWorkspace
        data={data}
        canWrite={canWrite}
        canApproveLeave={canApproveLeave}
        activeTab={activeTab}
      />
    </div>
  );
}
