import { getTodayDateKeyInTz, parseDateKeyToUtc } from "@/lib/date-tz";
import { prisma } from "@/server/db/prisma";

export interface DashboardActionTask {
  key: string;
  label: string;
  detail: string;
  href: string;
  tone: "warning" | "default";
}

export interface DashboardAnnouncementSummary {
  id: string;
  title: string;
  isPinned: boolean;
  publishAt: string;
}

export interface DashboardTaskContext {
  homeroomClassGroupIds?: readonly string[];
  canApproveReport?: boolean;
  canPublishReport?: boolean;
}

export async function fetchDashboardTasksAndAnnouncements(
  schoolId: string,
  activeAcademicYearId?: string | null,
  taskCtx?: DashboardTaskContext
): Promise<{
  tasks: DashboardActionTask[];
  recentAnnouncements: DashboardAnnouncementSummary[];
}> {
  const homeroomIds = [...(taskCtx?.homeroomClassGroupIds ?? [])];
  const todayUtc = parseDateKeyToUtc(getTodayDateKeyInTz());

  const [
    homerooms,
    pendingLeavesCount,
    submittedReportsCount,
    approvedReportsCount,
    rawAnnouncements,
  ] = await Promise.all([
    homeroomIds.length > 0 && activeAcademicYearId
      ? prisma.classGroup.findMany({
          where: {
            schoolId,
            academicYearId: activeAcademicYearId,
            id: { in: homeroomIds },
          },
          select: {
            id: true,
            name: true,
            _count: {
              select: {
                enrollments: { where: { status: "ACTIVE" } },
              },
            },
          },
        })
      : Promise.resolve([]),
    prisma.leaveRequest.count({
      where: {
        schoolId,
        status: "PENDING",
        ...(homeroomIds.length > 0 && !taskCtx?.canApproveReport
          ? {
              student: {
                enrollments: {
                  some: { classGroupId: { in: homeroomIds }, status: "ACTIVE" },
                },
              },
            }
          : {}),
      },
    }),
    taskCtx?.canApproveReport
      ? prisma.reportCard.count({ where: { schoolId, status: "SUBMITTED" } })
      : Promise.resolve(0),
    taskCtx?.canPublishReport
      ? prisma.reportCard.count({ where: { schoolId, status: "APPROVED" } })
      : Promise.resolve(0),
    prisma.announcement.findMany({
      where: { schoolId },
      orderBy: [{ isPinned: "desc" }, { publishAt: "desc" }],
      take: 3,
      select: { id: true, title: true, isPinned: true, publishAt: true },
    }),
  ]);

  const activeHomeroomIds = homerooms
    .filter((cls) => cls._count.enrollments > 0)
    .map((cls) => cls.id);

  // Single batched query replaces the previous N+1 per-homeroom attendance.count loop.
  const recordedClasses = new Set<string>();
  if (activeHomeroomIds.length > 0) {
    const recordedRows = await prisma.attendance.findMany({
      where: {
        schoolId,
        date: todayUtc,
        enrollment: {
          classGroupId: { in: activeHomeroomIds },
          status: "ACTIVE",
        },
      },
      select: {
        enrollment: { select: { classGroupId: true } },
      },
      distinct: ["enrollmentId"],
    });
    for (const row of recordedRows) {
      recordedClasses.add(row.enrollment.classGroupId);
    }
  }

  const tasks: DashboardActionTask[] = [];
  for (const cls of homerooms) {
    if (cls._count.enrollments === 0 || recordedClasses.has(cls.id)) continue;
    tasks.push({
      key: `att-${cls.id}`,
      label: `Absensi Hari Ini · Kelas ${cls.name}`,
      detail: `${cls._count.enrollments} siswa belum dicatat kehadirannya hari ini`,
      href: `/app/attendance?classId=${cls.id}`,
      tone: "warning",
    });
  }

  if (pendingLeavesCount > 0) {
    tasks.push({
      key: "pending-leaves",
      label: `${pendingLeavesCount} Pengajuan Izin Menunggu`,
      detail: "Tinjau permohonan izin sakit/izin agar otomatis mengisi absensi",
      href: "/app/attendance?tab=leaves",
      tone: "warning",
    });
  }
  if (submittedReportsCount > 0) {
    tasks.push({
      key: "submitted-reports",
      label: `${submittedReportsCount} Rapor Menunggu Persetujuan`,
      detail: "Siap ditinjau dan disetujui oleh Kepala Sekolah",
      href: "/app/report-cards",
      tone: "default",
    });
  }
  if (approvedReportsCount > 0) {
    tasks.push({
      key: "approved-reports",
      label: `${approvedReportsCount} Rapor Siap Diterbitkan`,
      detail: "Terbitkan ke portal orang tua lengkap dengan kode verifikasi QR",
      href: "/app/report-cards",
      tone: "default",
    });
  }

  return {
    tasks,
    recentAnnouncements: rawAnnouncements.map((a) => ({
      id: a.id,
      title: a.title,
      isPinned: a.isPinned,
      publishAt: a.publishAt.toISOString(),
    })),
  };
}
