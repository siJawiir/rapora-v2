import type {
  PortalAnnouncementItem,
  PortalAttendanceData,
  PortalHabitsData,
  PortalOverviewData,
  PortalStudentOption,
  PortalThreadItem,
} from "@/features/portal/types/portal.types";
import {
  computeHabitWeeklySummary,
  computePortalAttendanceStats,
  getLastNDaysKeys,
  parseDateKeyUtc,
} from "@/features/portal/utils/habit-helpers";
import { prisma } from "@/server/db/prisma";

function isVisibleToPortal(
  audience: unknown,
  studentClassGroupId?: string | null
): boolean {
  if (typeof audience === "object" && audience !== null && "target" in audience) {
    const rec = audience as Record<string, unknown>;
    const target = rec.target;
    if (target === "STAFF") return false;
    if (target === "CLASS_GROUP") {
      const targetClassId =
        typeof rec.classGroupId === "string" ? rec.classGroupId : null;
      return Boolean(
        studentClassGroupId && targetClassId && targetClassId === studentClassGroupId
      );
    }
  }
  return true;
}

export async function getPortalAccessibleStudents(args: {
  schoolId: string;
  academicYearId?: string | null;
  studentId?: string | null;
  linkedStudentIds: readonly string[];
}): Promise<PortalStudentOption[]> {
  const ids = Array.from(
    new Set([
      ...(args.studentId ? [args.studentId] : []),
      ...args.linkedStudentIds,
    ])
  );
  if (ids.length === 0) return [];

  const rows = await prisma.student.findMany({
    where: { schoolId: args.schoolId, id: { in: ids }, deletedAt: null },
    include: {
      enrollments: {
        where: {
          status: "ACTIVE",
          ...(args.academicYearId ? { academicYearId: args.academicYearId } : {}),
        },
        include: {
          classGroup: {
            select: {
              id: true,
              name: true,
              homeroomStaff: { select: { fullName: true, userId: true } },
            },
          },
        },
        take: 1,
      },
    },
    orderBy: { fullName: "asc" },
  });

  return rows.map((st) => {
    const cls = st.enrollments.at(0)?.classGroup;
    return {
      id: st.id,
      fullName: st.fullName,
      nis: st.nis,
      classGroupId: cls?.id ?? null,
      classGroupName: cls?.name ?? null,
      homeroomStaffName: cls?.homeroomStaff?.fullName ?? null,
      homeroomUserId: cls?.homeroomStaff?.userId ?? null,
    };
  });
}

export async function getPortalOverviewData(args: {
  schoolId: string;
  studentId: string;
  classGroupId?: string | null;
  todayKey: string;
}): Promise<PortalOverviewData> {
  const recentKeys = getLastNDaysKeys(args.todayKey, 7);
  const startUtc = parseDateKeyUtc(recentKeys.at(0) ?? args.todayKey);
  const endUtc = parseDateKeyUtc(args.todayKey);

  const [attendances, habitLogs, publishedReportsCount, rawAnnouncements] =
    await Promise.all([
      prisma.attendance.findMany({
        where: { schoolId: args.schoolId, studentId: args.studentId },
        select: { status: true },
        orderBy: { date: "desc" },
        take: 60,
      }),
      prisma.habitLog.findMany({
        where: {
          schoolId: args.schoolId,
          studentId: args.studentId,
          date: { gte: startUtc, lte: endUtc },
        },
        select: { date: true, done: true },
      }),
      prisma.reportCard.count({
        where: {
          schoolId: args.schoolId,
          studentId: args.studentId,
          status: "PUBLISHED",
        },
      }),
      prisma.announcement.findMany({
        where: { schoolId: args.schoolId },
        orderBy: [{ isPinned: "desc" }, { publishAt: "desc" }],
        take: 10,
      }),
    ]);

  const attStats = computePortalAttendanceStats(attendances);
  const habitSummary = computeHabitWeeklySummary(
    habitLogs.map((l) => ({ date: l.date.toISOString().slice(0, 10), done: l.done })),
    recentKeys
  );
  const announcements: PortalAnnouncementItem[] = rawAnnouncements
    .filter((a) => isVisibleToPortal(a.audience, args.classGroupId))
    .slice(0, 5)
    .map((a) => ({
      id: a.id,
      title: a.title,
      body: a.body,
      isPinned: a.isPinned,
      publishAt: a.publishAt.toISOString(),
    }));

  return {
    attendanceRate: attStats.rate,
    attendanceTotal: attStats.total,
    habitPercent: habitSummary.percent,
    habitCompletedChecks: habitSummary.completedChecks,
    publishedReportsCount,
    announcements,
  };
}

export async function getPortalAttendanceData(args: {
  schoolId: string;
  studentId: string;
}): Promise<PortalAttendanceData> {
  const [rawAtt, rawLeaves] = await Promise.all([
    prisma.attendance.findMany({
      where: { schoolId: args.schoolId, studentId: args.studentId },
      orderBy: { date: "desc" },
      take: 45,
    }),
    prisma.leaveRequest.findMany({
      where: { schoolId: args.schoolId, studentId: args.studentId },
      orderBy: { createdAt: "desc" },
      take: 25,
    }),
  ]);

  return {
    stats: computePortalAttendanceStats(rawAtt),
    recentAttendances: rawAtt.map((a) => ({
      id: a.id,
      date: a.date.toISOString().slice(0, 10),
      status: a.status,
      note: a.note,
    })),
    leaveRequests: rawLeaves.map((lv) => ({
      id: lv.id,
      type: lv.type,
      dateFrom: lv.dateFrom.toISOString().slice(0, 10),
      dateTo: lv.dateTo.toISOString().slice(0, 10),
      reason: lv.reason,
      status: lv.status,
    })),
  };
}

export async function getPortalHabitsData(args: {
  schoolId: string;
  studentId: string;
  dateKey: string;
}): Promise<PortalHabitsData> {
  const recentKeys = getLastNDaysKeys(args.dateKey, 7);
  const startUtc = parseDateKeyUtc(recentKeys.at(0) ?? args.dateKey);
  const endUtc = parseDateKeyUtc(args.dateKey);

  const logs = await prisma.habitLog.findMany({
    where: {
      schoolId: args.schoolId,
      studentId: args.studentId,
      date: { gte: startUtc, lte: endUtc },
    },
    select: { date: true, habit: true, done: true },
  });

  const formatted = logs.map((l) => ({
    date: l.date.toISOString().slice(0, 10),
    habit: l.habit,
    done: l.done,
  }));
  const doneCodesToday = formatted
    .filter((l) => l.date === args.dateKey && l.done)
    .map((l) => l.habit);

  const summary = computeHabitWeeklySummary(formatted, recentKeys);
  return {
    dateKey: args.dateKey,
    doneCodesToday,
    weeklyPercent: summary.percent,
    weeklyCompletedChecks: summary.completedChecks,
    weeklyPossibleChecks: summary.possibleChecks,
    weeklyActiveDays: summary.activeDays,
  };
}

export async function getPortalMessagesData(args: {
  schoolId: string;
  userId: string;
  studentId: string;
}): Promise<PortalThreadItem[]> {
  const threads = await prisma.messageThread.findMany({
    where: {
      schoolId: args.schoolId,
      participants: { some: { userId: args.userId } },
      OR: [{ studentId: args.studentId }, { studentId: null }],
    },
    include: {
      messages: {
        include: { sender: { select: { id: true, name: true } } },
        orderBy: { createdAt: "asc" },
        take: 60,
      },
    },
    orderBy: { lastMessageAt: "desc" },
    take: 15,
  });

  return threads.map((t) => ({
    id: t.id,
    subject: t.subject,
    lastMessageAt: t.lastMessageAt.toISOString(),
    messages: t.messages.map((m) => ({
      id: m.id,
      senderId: m.sender.id,
      senderName: m.sender.name,
      body: m.body,
      createdAt: m.createdAt.toISOString(),
    })),
  }));
}
