import type {
  HomeroomClassCardItem,
  TeachingAssignmentCardItem,
  TeachingHubData,
} from "@/features/teaching/types/teaching.types";
import { prisma } from "@/server/db/prisma";

export type {
  HomeroomClassCardItem,
  TeachingAssignmentCardItem,
  TeachingHubData,
} from "@/features/teaching/types/teaching.types";

function getTodayUtcMidnight(): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
}

export async function getTeachingHubData(args: {
  schoolId: string;
  academicYearId: string;
  termId?: string | null;
  staffId?: string | null;
  canViewAll: boolean;
}): Promise<TeachingHubData> {
  const todayUtc = getTodayUtcMidnight();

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

  const homeroomClasses: HomeroomClassCardItem[] = await Promise.all(
    rawHomerooms.map(async (cls) => {
      const [todayRecordedCount, pendingLeaveCount] = await Promise.all([
        prisma.attendance.count({
          where: {
            schoolId: args.schoolId,
            date: todayUtc,
            enrollment: { classGroupId: cls.id, status: "ACTIVE" },
          },
        }),
        prisma.leaveRequest.count({
          where: {
            schoolId: args.schoolId,
            status: "PENDING",
            student: {
              enrollments: { some: { classGroupId: cls.id, status: "ACTIVE" } },
            },
          },
        }),
      ]);
      return {
        id: cls.id,
        name: cls.name,
        gradeLevelName: cls.gradeLevel.name,
        phase: cls.gradeLevel.phase,
        studentCount: cls._count.enrollments,
        assignmentCount: cls._count.teachingAssignments,
        todayRecordedCount,
        pendingLeaveCount,
      };
    })
  );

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
