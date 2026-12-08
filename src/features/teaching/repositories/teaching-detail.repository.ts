import type {
  TeachingAssignmentDetailData,
  TeachingStudentAttendanceStats,
} from "@/features/teaching/types/teaching.types";
import { prisma } from "@/server/db/prisma";

function emptyAttendanceStats(): TeachingStudentAttendanceStats {
  return {
    present: 0,
    sick: 0,
    permit: 0,
    absent: 0,
    late: 0,
    dispensation: 0,
    total: 0,
  };
}

function aggregateAttendanceStats(
  rows: readonly { studentId: string; status: string }[]
): {
  statsMap: Map<string, TeachingStudentAttendanceStats>;
  overallAttendanceRate: number | null;
} {
  const statsMap = new Map<string, TeachingStudentAttendanceStats>();
  let total = 0;
  let effectivePresent = 0;

  for (const row of rows) {
    const cur = statsMap.get(row.studentId) ?? emptyAttendanceStats();
    cur.total++;
    total++;
    if (row.status === "PRESENT") {
      cur.present++;
      effectivePresent++;
    } else if (row.status === "SICK") {
      cur.sick++;
    } else if (row.status === "PERMIT") {
      cur.permit++;
    } else if (row.status === "ABSENT") {
      cur.absent++;
    } else if (row.status === "LATE") {
      cur.late++;
      effectivePresent++;
    } else {
      cur.dispensation++;
      effectivePresent++;
    }
    statsMap.set(row.studentId, cur);
  }

  return {
    statsMap,
    overallAttendanceRate:
      total > 0 ? Math.round((effectivePresent / total) * 100) : null,
  };
}

export async function getTeachingAssignmentDetail(args: {
  schoolId: string;
  assignmentId: string;
  termId?: string | null;
}): Promise<TeachingAssignmentDetailData | null> {
  const ta = await prisma.teachingAssignment.findFirst({
    where: { id: args.assignmentId, schoolId: args.schoolId },
    include: {
      academicYear: { select: { name: true, curriculumType: true } },
      staff: { select: { id: true, fullName: true } },
      subject: { select: { id: true, code: true, name: true, kind: true } },
      classGroup: {
        include: {
          gradeLevel: { select: { id: true, name: true, phase: true } },
          homeroomStaff: { select: { fullName: true } },
          enrollments: {
            where: { status: "ACTIVE" },
            include: {
              student: {
                select: {
                  id: true,
                  fullName: true,
                  nis: true,
                  nisn: true,
                  gender: true,
                },
              },
            },
            orderBy: [{ rollNumber: "asc" }, { student: { fullName: "asc" } }],
          },
        },
      },
      assessments: {
        where: args.termId ? { termId: args.termId } : undefined,
        include: {
          _count: { select: { scores: true } },
          objectives: {
            include: { learningObjective: { select: { code: true } } },
          },
        },
        orderBy: { date: "desc" },
      },
    },
  });

  if (!ta) return null;

  const [objectives, attendances] = await Promise.all([
    prisma.learningObjective.findMany({
      where: {
        schoolId: args.schoolId,
        subjectId: ta.subject.id,
        gradeLevelId: ta.classGroup.gradeLevel.id,
        isActive: true,
      },
      orderBy: [{ order: "asc" }, { code: "asc" }],
    }),
    prisma.attendance.findMany({
      where: {
        schoolId: args.schoolId,
        enrollment: { classGroupId: ta.classGroup.id, status: "ACTIVE" },
      },
      select: { studentId: true, status: true },
    }),
  ]);

  const { statsMap, overallAttendanceRate } = aggregateAttendanceStats(attendances);

  return {
    id: ta.id,
    staffId: ta.staff.id,
    staffName: ta.staff.fullName,
    academicYearName: ta.academicYear.name,
    curriculumType: ta.academicYear.curriculumType,
    classGroup: {
      id: ta.classGroup.id,
      name: ta.classGroup.name,
      gradeLevelId: ta.classGroup.gradeLevel.id,
      gradeLevelName: ta.classGroup.gradeLevel.name,
      phase: ta.classGroup.gradeLevel.phase,
      homeroomStaffName: ta.classGroup.homeroomStaff?.fullName ?? null,
    },
    subject: ta.subject,
    students: ta.classGroup.enrollments.map((en) => ({
      enrollmentId: en.id,
      studentId: en.student.id,
      rollNumber: en.rollNumber,
      fullName: en.student.fullName,
      nis: en.student.nis,
      nisn: en.student.nisn,
      gender: en.student.gender,
      attendance: statsMap.get(en.student.id) ?? emptyAttendanceStats(),
    })),
    objectives: objectives.map((obj) => ({
      id: obj.id,
      code: obj.code,
      description: obj.description,
      shortDescription: obj.shortDescription,
      domain: obj.domain,
      kktp: obj.kktp !== null ? Number(obj.kktp) : null,
      termType: obj.termType,
      order: obj.order,
      source: obj.source,
    })),
    assessments: ta.assessments.map((a) => ({
      id: a.id,
      title: a.title,
      purpose: a.purpose,
      technique: a.technique,
      date: a.date.toISOString().slice(0, 10),
      maxScore: Number(a.maxScore),
      scoredCount: a._count.scores,
      objectiveCodes: a.objectives.map((o) => o.learningObjective.code),
    })),
    overallAttendanceRate,
  };
}
