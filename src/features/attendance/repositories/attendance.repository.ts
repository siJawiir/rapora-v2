import type {
  AttendanceClassOption,
  AttendancePageData,
  DailyAttendanceRowItem,
  LeaveRequestItem,
} from "@/features/attendance/types/attendance.types";
import {
  buildAcademicMonthOptions,
  buildClassRecapRowsFromGroups,
} from "@/features/attendance/utils/attendance-recap";
import {
  formatUtcDateKey,
  getMonthDateRangeUtc,
  parseDateKeyToUtcDate,
} from "@/features/attendance/utils/attendance-helpers";
import { prisma } from "@/server/db/prisma";

export type {
  AttendanceClassOption,
  AttendanceMonthOption,
  AttendancePageData,
  DailyAttendanceRowItem,
  LeaveRequestItem,
} from "@/features/attendance/types/attendance.types";

export type AttendanceTab = "daily" | "leaves" | "recap";

async function fetchClassAttendanceDetails(args: {
  schoolId: string;
  classGroupId: string;
  dateKey: string;
  monthKey: string;
  activeTab: AttendanceTab;
}): Promise<{
  dailyRows: DailyAttendanceRowItem[];
  hasSavedAnyDaily: boolean;
  recapRows: AttendancePageData["recapRows"];
  leaveRequests: LeaveRequestItem[];
  pendingLeavesCount: number;
}> {
  const enrollments = await prisma.enrollment.findMany({
    where: {
      schoolId: args.schoolId,
      classGroupId: args.classGroupId,
      status: "ACTIVE",
    },
    include: {
      student: { select: { id: true, fullName: true, nis: true, gender: true } },
    },
    orderBy: [{ rollNumber: "asc" }, { student: { fullName: "asc" } }],
  });

  const studentIds = enrollments.map((e) => e.student.id);
  const dateUtc = parseDateKeyToUtcDate(args.dateKey);
  const monthRange = getMonthDateRangeUtc(args.monthKey);

  const pendingLeavesCountPromise =
    studentIds.length > 0
      ? prisma.leaveRequest.count({
          where: {
            schoolId: args.schoolId,
            studentId: { in: studentIds },
            status: "PENDING",
          },
        })
      : Promise.resolve(0);

  const dailyPromise =
    args.activeTab === "daily"
      ? Promise.all([
          prisma.attendance.findMany({
            where: {
              schoolId: args.schoolId,
              date: dateUtc,
              enrollment: { classGroupId: args.classGroupId, status: "ACTIVE" },
            },
            select: { studentId: true, status: true, note: true, source: true },
          }),
          studentIds.length > 0
            ? prisma.leaveRequest.findMany({
                where: {
                  schoolId: args.schoolId,
                  studentId: { in: studentIds },
                  status: "APPROVED",
                  dateFrom: { lte: dateUtc },
                  dateTo: { gte: dateUtc },
                },
                select: { studentId: true },
              })
            : Promise.resolve([]),
        ])
      : Promise.resolve([[], []] as const);

  const recapPromise =
    args.activeTab === "recap"
      ? prisma.attendance.groupBy({
          by: ["studentId", "status"],
          where: {
            schoolId: args.schoolId,
            enrollment: { classGroupId: args.classGroupId, status: "ACTIVE" },
            ...(monthRange
              ? { date: { gte: monthRange.start, lt: monthRange.endExclusive } }
              : {}),
          },
          _count: { _all: true },
        })
      : Promise.resolve([]);

  const leavesPromise =
    args.activeTab === "leaves" && studentIds.length > 0
      ? prisma.leaveRequest.findMany({
          where: { schoolId: args.schoolId, studentId: { in: studentIds } },
          include: {
            student: { select: { id: true, fullName: true, nis: true } },
            requestedBy: { select: { name: true } },
            reviewedBy: { select: { name: true } },
          },
          orderBy: { createdAt: "desc" },
          take: 60,
        })
      : Promise.resolve([]);

  const [pendingLeavesCount, [dailyAttendances, approvedLeavesToday], recapGroups, rawLeaves] =
    await Promise.all([
      pendingLeavesCountPromise,
      dailyPromise,
      recapPromise,
      leavesPromise,
    ]);

  const dailyByStudent = new Map(dailyAttendances.map((d) => [d.studentId, d]));
  const approvedSet = new Set(approvedLeavesToday.map((l) => l.studentId));

  return {
    dailyRows: enrollments.map((en) => {
      const saved = dailyByStudent.get(en.student.id);
      return {
        studentId: en.student.id,
        enrollmentId: en.id,
        rollNumber: en.rollNumber,
        fullName: en.student.fullName,
        nis: en.student.nis,
        gender: en.student.gender,
        savedStatus: saved ? saved.status : null,
        note: saved?.note ?? "",
        source: saved ? saved.source : null,
        hasApprovedLeaveToday: approvedSet.has(en.student.id),
      };
    }),
    hasSavedAnyDaily: dailyAttendances.length > 0,
    recapRows:
      args.activeTab === "recap"
        ? buildClassRecapRowsFromGroups(enrollments, recapGroups)
        : [],
    leaveRequests: rawLeaves.map((lv) => ({
      id: lv.id,
      studentId: lv.studentId,
      studentName: lv.student.fullName,
      studentNis: lv.student.nis,
      type: lv.type,
      dateFrom: formatUtcDateKey(lv.dateFrom),
      dateTo: formatUtcDateKey(lv.dateTo),
      reason: lv.reason,
      status: lv.status,
      requestedByName: lv.requestedBy.name,
      reviewedByName: lv.reviewedBy?.name ?? null,
      reviewedAt: lv.reviewedAt ? lv.reviewedAt.toISOString() : null,
      reviewNote: lv.reviewNote,
      createdAt: lv.createdAt.toISOString(),
    })),
    pendingLeavesCount,
  };
}

export async function getAttendancePageData(args: {
  schoolId: string;
  academicYearId: string;
  academicStartYear: number;
  selectedClassGroupId?: string | null;
  dateKey: string;
  monthKey: string;
  activeTab?: AttendanceTab;
  homeroomClassGroupIds: readonly string[];
  canReadAll: boolean;
}): Promise<AttendancePageData> {
  const homeroomSet = new Set(args.homeroomClassGroupIds);
  const whereClasses = args.canReadAll
    ? { schoolId: args.schoolId, academicYearId: args.academicYearId }
    : {
        schoolId: args.schoolId,
        academicYearId: args.academicYearId,
        id: { in: [...homeroomSet] },
      };

  const rawClasses = await prisma.classGroup.findMany({
    where: whereClasses,
    include: {
      gradeLevel: { select: { name: true, order: true } },
      homeroomStaff: { select: { fullName: true } },
    },
    orderBy: [{ gradeLevel: { order: "asc" } }, { name: "asc" }],
  });

  const classGroups: AttendanceClassOption[] = rawClasses
    .map((cg) => ({
      id: cg.id,
      name: cg.name,
      gradeLevelName: cg.gradeLevel.name,
      gradeOrder: cg.gradeLevel.order,
      homeroomStaffName: cg.homeroomStaff?.fullName ?? null,
      isHomeroom: homeroomSet.has(cg.id),
    }))
    .sort((a, b) => {
      if (a.isHomeroom !== b.isHomeroom) return a.isHomeroom ? -1 : 1;
      if (a.gradeOrder !== b.gradeOrder) return a.gradeOrder - b.gradeOrder;
      return a.name.localeCompare(b.name, "id");
    });

  const activeClassGroup =
    (args.selectedClassGroupId
      ? classGroups.find((c) => c.id === args.selectedClassGroupId)
      : undefined) ??
    classGroups.at(0) ??
    null;

  const monthOptions = buildAcademicMonthOptions(
    args.academicStartYear,
    args.monthKey
  );

  if (!activeClassGroup) {
    return {
      classGroups,
      activeClassGroup: null,
      dateKey: args.dateKey,
      monthKey: args.monthKey,
      monthOptions,
      dailyRows: [],
      hasSavedAnyDaily: false,
      recapRows: [],
      leaveRequests: [],
      pendingLeavesCount: 0,
    };
  }

  const details = await fetchClassAttendanceDetails({
    schoolId: args.schoolId,
    classGroupId: activeClassGroup.id,
    dateKey: args.dateKey,
    monthKey: args.monthKey,
    activeTab: args.activeTab ?? "daily",
  });

  return {
    classGroups,
    activeClassGroup,
    dateKey: args.dateKey,
    monthKey: args.monthKey,
    monthOptions,
    ...details,
  };
}
