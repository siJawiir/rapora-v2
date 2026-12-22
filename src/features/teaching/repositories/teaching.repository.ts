import type {
  HomeroomClassCardItem,
  TeachingAssignmentCardItem,
  TeachingHubData,
} from "@/features/teaching/types/teaching.types";
import { getTodayDateKeyInTz, parseDateKeyToUtc } from "@/lib/date-tz";
import { prisma } from "@/server/db/prisma";

export type {
  HomeroomClassCardItem,
  TeachingAssignmentCardItem,
  TeachingHubData,
} from "@/features/teaching/types/teaching.types";

async function fetchHomeroomBadgeCounts(
  schoolId: string,
  homeroomIds: string[],
  todayUtc: Date
): Promise<{
  attendanceByClass: Map<string, number>;
  pendingLeavesByClass: Map<string, number>;
}> {
  const attendanceByClass = new Map<string, number>();
  const pendingLeavesByClass = new Map<string, number>();
  if (homeroomIds.length === 0) {
    return { attendanceByClass, pendingLeavesByClass };
  }

  const [attendanceRows, pendingLeaveRows] = await Promise.all([
    prisma.attendance.findMany({
      where: {
        schoolId,
        date: todayUtc,
        enrollment: { classGroupId: { in: homeroomIds }, status: "ACTIVE" },
      },
      select: { enrollment: { select: { classGroupId: true } } },
    }),
    prisma.leaveRequest.findMany({
      where: {
        schoolId,
        status: "PENDING",
        student: {
          enrollments: {
            some: { classGroupId: { in: homeroomIds }, status: "ACTIVE" },
          },
        },
      },
      select: {
        student: {
          select: {
            enrollments: {
              where: { classGroupId: { in: homeroomIds }, status: "ACTIVE" },
              select: { classGroupId: true },
            },
          },
        },
      },
    }),
  ]);

  for (const row of attendanceRows) {
    const classId = row.enrollment.classGroupId;
    attendanceByClass.set(classId, (attendanceByClass.get(classId) ?? 0) + 1);
  }

  for (const leave of pendingLeaveRows) {
    const classIds = new Set(
      leave.student.enrollments.map((en) => en.classGroupId)
    );
    for (const classId of classIds) {
      pendingLeavesByClass.set(
        classId,
        (pendingLeavesByClass.get(classId) ?? 0) + 1
      );
    }
  }

  return { attendanceByClass, pendingLeavesByClass };
}

export async function getTeachingHubData(args: {
  schoolId: string;
  academicYearId: string;
  termId?: string | null;
  staffId?: string | null;
  canViewAll: boolean;
}): Promise<TeachingHubData> {
  const todayUtc = parseDateKeyToUtc(getTodayDateKeyInTz());

  const [rawHomerooms, rawAssignments, objectiveGroups] = await Promise.all([
    args.staffId
      ? prisma.classGroup.findMany({
          where: {
            schoolId: args.schoolId,
            academicYearId: args.academicYearId,
            homeroomStaffId: args.staffId,
          },
          include: {
            gradeLevel: { select: { name: true, phase: true, order: true } },
            _count: {
              select: {
                enrollments: { where: { status: "ACTIVE" } },
                teachingAssignments: true,
              },
            },
          },
          orderBy: [{ gradeLevel: { order: "asc" } }, { name: "asc" }],
        })
      : Promise.resolve([]),
    prisma.teachingAssignment.findMany({
      where: {
        schoolId: args.schoolId,
        academicYearId: args.academicYearId,
        ...(args.canViewAll ? {} : { staffId: args.staffId ?? "__none__" }),
      },
      include: {
        staff: { select: { id: true, fullName: true } },
        subject: { select: { id: true, code: true, name: true, kind: true } },
        classGroup: {
          include: {
            gradeLevel: {
              select: { id: true, name: true, phase: true, order: true },
            },
            homeroomStaff: { select: { fullName: true } },
            _count: { select: { enrollments: { where: { status: "ACTIVE" } } } },
          },
        },
        _count: {
          select: {
            assessments: args.termId
              ? { where: { termId: args.termId } }
              : true,
          },
        },
      },
      orderBy: [
        { classGroup: { gradeLevel: { order: "asc" } } },
        { classGroup: { name: "asc" } },
        { subject: { name: "asc" } },
      ],
    }),
    prisma.learningObjective.groupBy({
      by: ["subjectId", "gradeLevelId"],
      where: { schoolId: args.schoolId, isActive: true },
      _count: { _all: true },
    }),
  ]);

  const { attendanceByClass, pendingLeavesByClass } =
    await fetchHomeroomBadgeCounts(
      args.schoolId,
      rawHomerooms.map((c) => c.id),
      todayUtc
    );

  const homeroomClasses: HomeroomClassCardItem[] = rawHomerooms.map((cls) => ({
    id: cls.id,
    name: cls.name,
    gradeLevelName: cls.gradeLevel.name,
    phase: cls.gradeLevel.phase,
    studentCount: cls._count.enrollments,
    assignmentCount: cls._count.teachingAssignments,
    todayRecordedCount: attendanceByClass.get(cls.id) ?? 0,
    pendingLeaveCount: pendingLeavesByClass.get(cls.id) ?? 0,
  }));

  const objCountMap = new Map(
    objectiveGroups.map((g) => [`${g.subjectId}:${g.gradeLevelId}`, g._count._all])
  );

  const assignments: TeachingAssignmentCardItem[] = rawAssignments.map((ta) => ({
    id: ta.id,
    isMine: Boolean(args.staffId && ta.staffId === args.staffId),
    staffId: ta.staff.id,
    staffName: ta.staff.fullName,
    classGroupId: ta.classGroup.id,
    classGroupName: ta.classGroup.name,
    gradeLevelId: ta.classGroup.gradeLevel.id,
    gradeLevelName: ta.classGroup.gradeLevel.name,
    gradeOrder: ta.classGroup.gradeLevel.order,
    phase: ta.classGroup.gradeLevel.phase,
    homeroomStaffName: ta.classGroup.homeroomStaff?.fullName ?? null,
    subjectId: ta.subject.id,
    subjectCode: ta.subject.code,
    subjectName: ta.subject.name,
    subjectKind: ta.subject.kind,
    studentCount: ta.classGroup._count.enrollments,
    objectiveCount:
      objCountMap.get(`${ta.subjectId}:${ta.classGroup.gradeLevelId}`) ?? 0,
    assessmentCount: ta._count.assessments,
  }));

  return { homeroomClasses, assignments };
}
