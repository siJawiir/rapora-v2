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

function getTodayUtcMidnight(): Date {
  const n = new Date();
  return new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()));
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
  const todayUtc = getTodayUtcMidnight();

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

  const tasks: DashboardActionTask[] = [];
  for (const cls of homerooms) {
    if (cls._count.enrollments === 0) continue;
    const recorded = await prisma.attendance.count({
      where: {
        schoolId,
        date: todayUtc,
        enrollment: { classGroupId: cls.id, status: "ACTIVE" },
      },
    });
    if (recorded === 0) {
      tasks.push({
        key: `att-${cls.id}`,
        label: `Absensi Hari Ini · Kelas ${cls.name}`,
        detail: `${cls._count.enrollments} siswa belum dicatat kehadirannya hari ini`,
        href: `/app/attendance?classId=${cls.id}`,
        tone: "warning",
      });
    }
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
