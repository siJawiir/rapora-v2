import type { AssessmentAssignmentOption } from "@/features/assessment/types/assessment.types";
import { prisma } from "@/server/db/prisma";

export async function getAccessibleTeachingAssignments(args: {
  schoolId: string;
  academicYearId: string;
  termId?: string;
  staffId?: string | null;
  canViewAll: boolean;
}): Promise<AssessmentAssignmentOption[]> {
  const rows = await prisma.teachingAssignment.findMany({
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
          gradeLevel: { select: { id: true, name: true, order: true } },
          _count: { select: { enrollments: { where: { status: "ACTIVE" } } } },
        },
      },
    },
    orderBy: [
      { classGroup: { gradeLevel: { order: "asc" } } },
      { classGroup: { name: "asc" } },
      { subject: { name: "asc" } },
    ],
  });

  const statsMap = new Map<string, { assessmentCount: number; scoreCount: number }>();
  if (args.termId && rows.length > 0) {
    const assessmentStats = await prisma.assessment.findMany({
      where: {
        schoolId: args.schoolId,
        termId: args.termId,
        teachingAssignmentId: { in: rows.map((r) => r.id) },
      },
      select: {
        teachingAssignmentId: true,
        _count: { select: { scores: true } },
      },
    });
    for (const st of assessmentStats) {
      const current = statsMap.get(st.teachingAssignmentId) ?? {
        assessmentCount: 0,
        scoreCount: 0,
      };
      current.assessmentCount += 1;
      current.scoreCount += st._count.scores;
      statsMap.set(st.teachingAssignmentId, current);
    }
  }

  return rows
    .map((ta) => {
      const studentCount = ta.classGroup._count.enrollments;
      const stats = statsMap.get(ta.id) ?? { assessmentCount: 0, scoreCount: 0 };
      const target = stats.assessmentCount * studentCount;
      const gradedProgressPercent =
        target > 0 ? Math.min(100, Math.round((stats.scoreCount / target) * 100)) : 0;

      return {
        id: ta.id,
        isMine: Boolean(args.staffId && ta.staffId === args.staffId),
        staffId: ta.staff.id,
        staffName: ta.staff.fullName,
        classGroupId: ta.classGroup.id,
        classGroupName: ta.classGroup.name,
        gradeLevelId: ta.classGroup.gradeLevel.id,
        gradeLevelName: ta.classGroup.gradeLevel.name,
        gradeOrder: ta.classGroup.gradeLevel.order,
        subjectId: ta.subject.id,
        subjectCode: ta.subject.code,
        subjectName: ta.subject.name,
        subjectKind: ta.subject.kind,
        studentCount,
        assessmentCount: stats.assessmentCount,
        gradedProgressPercent,
      };
    })
    .sort((a, b) => {
      if (a.isMine !== b.isMine) return a.isMine ? -1 : 1;
      if (a.gradeOrder !== b.gradeOrder) return a.gradeOrder - b.gradeOrder;
      return a.classGroupName.localeCompare(b.classGroupName, "id");
    });
}

