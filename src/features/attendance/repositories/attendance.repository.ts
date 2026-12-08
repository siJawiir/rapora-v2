import type {
  AttendanceClassOption,
  AttendanceMonthOption,
  AttendancePageData,
  DailyAttendanceRowItem,
  LeaveRequestItem,
} from "@/features/attendance/types/attendance.types";
import {
  buildClassRecapRows,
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

const MONTH_NAMES_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
] as const;

function buildAcademicMonthOptions(
  startYear: number,
  currentMonthKey: string
): AttendanceMonthOption[] {
  const options: AttendanceMonthOption[] = [
    { value: "ALL", label: "Semua Bulan (Tahun Ajaran)" },
  ];
  const seen = new Set<string>(["ALL"]);
  for (let offset = 0; offset < 12; offset++) {
    const monthIndex = (6 + offset) % 12;
    const year = monthIndex >= 6 ? startYear : startYear + 1;
    const key = `${year}-${String(monthIndex + 1).padStart(2, "0")}`;
    seen.add(key);
    options.push({ value: key, label: `${MONTH_NAMES_ID[monthIndex]} ${year}` });
  }
  if (currentMonthKey !== "ALL" && !seen.has(currentMonthKey)) {
    const [y, m] = currentMonthKey.split("-").map(Number);
    if (y && m >= 1 && m <= 12) {
      options.push({
        value: currentMonthKey,
        label: `${MONTH_NAMES_ID[m - 1]} ${y}`,
      });
    }
  }
  return options;
}

async function fetchClassAttendanceDetails(args: {
  schoolId: string;
  classGroupId: string;
  dateKey: string;
  monthKey: string;
}): Promise<{
  dailyRows: DailyAttendanceRowItem[];
  hasSavedAnyDaily: boolean;
  recapRows: AttendancePageData["recapRows"];
  leaveRequests: LeaveRequestItem[];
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

  const [dailyAttendances, approvedLeavesToday, recapAttendances, rawLeaves] =
    await Promise.all([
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
      prisma.attendance.findMany({
        where: {
          schoolId: args.schoolId,
          enrollment: { classGroupId: args.classGroupId, status: "ACTIVE" },
          ...(monthRange
            ? { date: { gte: monthRange.start, lt: monthRange.endExclusive } }
            : {}),
        },
        select: { studentId: true, status: true },
      }),
      studentIds.length > 0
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
        : Promise.resolve([]),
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
    recapRows: buildClassRecapRows(enrollments, recapAttendances),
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
  };
}

export async function getAttendancePageData(args: {
  schoolId: string;
  academicYearId: string;
  academicStartYear: number;
  selectedClassGroupId?: string | null;
  dateKey: string;
  monthKey: string;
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
    };
  }

  const details = await fetchClassAttendanceDetails({
    schoolId: args.schoolId,
    classGroupId: activeClassGroup.id,
    dateKey: args.dateKey,
    monthKey: args.monthKey,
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
