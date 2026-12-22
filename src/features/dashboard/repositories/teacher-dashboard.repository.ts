import { prisma } from "@/server/db/prisma";

export interface TeacherHomeroomSummary {
  id: string;
  name: string;
  gradeLevelName: string;
  studentCount: number;
}

export interface TeacherAssignmentSummary {
  id: string;
  subjectName: string;
  classGroupName: string;
  studentCount: number;
  assessmentCount: number;
}

export interface TeacherDashboardOverview {
  homerooms: TeacherHomeroomSummary[];
  assignments: TeacherAssignmentSummary[];
}

export async function getTeacherDashboardOverview(args: {
  schoolId: string;
  academicYearId?: string | null;
  termId?: string | null;
  staffId?: string | null;
}): Promise<TeacherDashboardOverview> {
  if (!args.academicYearId || !args.staffId) {
    return { homerooms: [], assignments: [] };
  }

  const [homerooms, assignments] = await Promise.all([
    prisma.classGroup.findMany({
      where: {
        schoolId: args.schoolId,
        academicYearId: args.academicYearId,
        homeroomStaffId: args.staffId,
      },
      select: {
        id: true,
        name: true,
        gradeLevel: { select: { name: true, order: true } },
        _count: { select: { enrollments: { where: { status: "ACTIVE" } } } },
      },
      orderBy: [{ gradeLevel: { order: "asc" } }, { name: "asc" }],
    }),
    prisma.teachingAssignment.findMany({
      where: {
        schoolId: args.schoolId,
        academicYearId: args.academicYearId,
        staffId: args.staffId,
      },
      select: {
        id: true,
        subject: { select: { name: true } },
        classGroup: {
          select: {
            name: true,
            gradeLevel: { select: { order: true } },
            _count: { select: { enrollments: { where: { status: "ACTIVE" } } } },
          },
        },
      },
      orderBy: [
        { classGroup: { gradeLevel: { order: "asc" } } },
        { classGroup: { name: "asc" } },
        { subject: { name: "asc" } },
      ],
    }),
  ]);

  const countMap = new Map<string, number>();
  if (args.termId && assignments.length > 0) {
    const grouped = await prisma.assessment.groupBy({
      by: ["teachingAssignmentId"],
      where: {
        schoolId: args.schoolId,
        termId: args.termId,
        teachingAssignmentId: { in: assignments.map((a) => a.id) },
      },
      _count: { _all: true },
    });
    for (const row of grouped) {
      countMap.set(row.teachingAssignmentId, row._count._all);
    }
  }

  return {
    homerooms: homerooms.map((h) => ({
      id: h.id,
      name: h.name,
      gradeLevelName: h.gradeLevel.name,
      studentCount: h._count.enrollments,
    })),
    assignments: assignments.map((a) => ({
      id: a.id,
      subjectName: a.subject.name,
      classGroupName: a.classGroup.name,
      studentCount: a.classGroup._count.enrollments,
      assessmentCount: countMap.get(a.id) ?? 0,
    })),
  };
}
