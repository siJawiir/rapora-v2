import type { Prisma } from "@/generated/prisma/client";
import { PROFILE_DIMENSIONS_SEED } from "@/config/curriculum-presets";
import {
  batchCompileClassCards,
  buildAbsenceMapFromGroups,
} from "@/features/report-cards/services/report-compile-batch";
import { toRawPolicyRecord } from "@/features/report-cards/services/report-compile-helpers";
import type { GradingPolicyConfig } from "@/lib/grading/grading-types";
import {
  resolveGradingPolicyConfig,
  type RawGradingPolicyRecord,
} from "@/lib/grading/policy-utils";
import { prisma } from "@/server/db/prisma";

function buildPolicyMap(args: {
  teachingAssignments: readonly { subjectId: string; subject: { kind: string } }[];
  gradeSubjects: readonly {
    subjectId: string;
    curriculumType: "KURIKULUM_NASIONAL" | "KURIKULUM_2013" | "CUSTOM";
    kkm: unknown;
    reportOrder: number;
    gradingPolicy: Parameters<typeof toRawPolicyRecord>[0];
  }[];
  rawPolicies: readonly RawGradingPolicyRecord[];
  defaultCurriculum: "KURIKULUM_NASIONAL" | "KURIKULUM_2013" | "CUSTOM";
  schoolLevel: string;
}): Map<string, { policy: GradingPolicyConfig; kkm: number | null; order: number }> {
  const gsBySubject = new Map(args.gradeSubjects.map((gs) => [gs.subjectId, gs]));
  const map = new Map<
    string,
    { policy: GradingPolicyConfig; kkm: number | null; order: number }
  >();
  args.teachingAssignments.forEach((ta, idx) => {
    const gs = gsBySubject.get(ta.subjectId);
    const policy = resolveGradingPolicyConfig({
      gradeSubjectPolicy: gs ? toRawPolicyRecord(gs.gradingPolicy) : null,
      schoolPolicies: args.rawPolicies,
      curriculumType: gs?.curriculumType ?? args.defaultCurriculum,
      subjectKind: ta.subject.kind,
      schoolLevel: args.schoolLevel,
    });
    const kkm =
      gs?.kkm !== null && gs?.kkm !== undefined ? Number(gs.kkm) : policy.defaultKktp;
    map.set(ta.subjectId, { policy, kkm, order: gs?.reportOrder ?? idx + 1 });
  });
  return map;
}

function groupByKey<T>(
  items: readonly T[],
  keyFn: (item: T) => string
): Map<string, T[]> {
  const map = new Map<string, T[]>();
  for (const item of items) {
    const key = keyFn(item);
    const list = map.get(key);
    if (list) list.push(item);
    else map.set(key, [item]);
  }
  return map;
}

interface CompileBatchSources {
  gradeSubjects: Prisma.GradeSubjectGetPayload<{ include: { gradingPolicy: true } }>[];
  assessments: Prisma.AssessmentGetPayload<{ include: { objectives: { include: { learningObjective: true } }; scores: true } }>[];
  attendanceGroups: { studentId: string; status: string; _count: { _all: number } }[];
  cocurriculars: { studentId: string; dimensionCode: string; rating: string }[];
  extraMembers: Prisma.ExtracurricularMemberGetPayload<{ include: { assessments: true } }>[];
  existingCards: Prisma.ReportCardGetPayload<{
    select: {
      id: true; studentId: true; status: true;
      subjects: { select: { id: true; subjectId: true; descriptionSource: true; description: true; knowledgeDescription: true; skillDescription: true } };
    };
  }>[];
}

async function fetchCompileBatchSources(args: {
  schoolId: string; academicYearId: string; gradeLevelId: string; classGroupId: string;
  termId: string; periodId: string; termStartDate: Date; termEndDate: Date;
  assignmentIds: string[]; studentIds: string[];
}): Promise<CompileBatchSources> {
  const [gradeSubjects, assessments, attendanceGroups, cocurriculars, extraMembers, existingCards] = await Promise.all([
    prisma.gradeSubject.findMany({
      where: {
        schoolId: args.schoolId,
        academicYearId: args.academicYearId,
        gradeLevelId: args.gradeLevelId,
      },
      include: { gradingPolicy: true },
    }),
    args.assignmentIds.length > 0
      ? prisma.assessment.findMany({
          where: {
            schoolId: args.schoolId,
            teachingAssignmentId: { in: args.assignmentIds },
            termId: args.termId,
          },
          include: {
            objectives: { include: { learningObjective: true } },
            scores: true,
          },
        })
      : Promise.resolve([]),
    prisma.attendance.groupBy({
      by: ["studentId", "status"],
      where: {
        schoolId: args.schoolId,
        enrollment: { classGroupId: args.classGroupId, status: "ACTIVE" },
        date: { gte: args.termStartDate, lte: args.termEndDate },
      },
      _count: { _all: true },
    }),
    args.studentIds.length > 0
      ? prisma.cocurricularAssessment.findMany({
          where: {
            studentId: { in: args.studentIds },
            activity: { schoolId: args.schoolId, termId: args.termId },
          },
          select: { studentId: true, dimensionCode: true, rating: true },
        })
      : Promise.resolve([]),
    args.studentIds.length > 0
      ? prisma.extracurricularMember.findMany({
          where: {
            studentId: { in: args.studentIds },
            academicYearId: args.academicYearId,
          },
          include: { assessments: { where: { termId: args.termId }, take: 1 } },
        })
      : Promise.resolve([]),
    prisma.reportCard.findMany({
      where: {
        schoolId: args.schoolId,
        reportPeriodId: args.periodId,
        classGroupId: args.classGroupId,
      },
      select: {
        id: true,
        studentId: true,
        status: true,
        subjects: {
          select: {
            id: true,
            subjectId: true,
            descriptionSource: true,
            description: true,
            knowledgeDescription: true,
            skillDescription: true,
          },
        },
      },
    }),
  ]);
  return { gradeSubjects, assessments, attendanceGroups, cocurriculars, extraMembers, existingCards };
}

export async function compileClassReportCardsService(args: {
  schoolId: string;
  schoolLevel: string;
  reportPeriodId: string;
  classGroupId: string;
}): Promise<{ compiledCount: number; skippedFinalCount: number }> {
  const [period, classGroup, schoolPolicies] = await Promise.all([
    prisma.reportPeriod.findFirst({
      where: { id: args.reportPeriodId, schoolId: args.schoolId },
      include: { term: true },
    }),
    prisma.classGroup.findFirst({
      where: { id: args.classGroupId, schoolId: args.schoolId },
      include: {
        academicYear: true,
        enrollments: {
          where: { status: "ACTIVE" },
          include: {
            student: { select: { id: true, fullName: true, nickname: true } },
          },
          orderBy: [{ rollNumber: "asc" }, { student: { fullName: "asc" } }],
        },
        teachingAssignments: {
          include: { subject: true },
          orderBy: { subject: { name: "asc" } },
        },
      },
    }),
    prisma.gradingPolicy.findMany({ where: { schoolId: args.schoolId } }),
  ]);

  if (!period || !classGroup) {
    throw new Error("Periode rapor atau rombel tidak ditemukan.");
  }

  const {
    gradeSubjects,
    assessments,
    attendanceGroups,
    cocurriculars,
    extraMembers,
    existingCards,
  } = await fetchCompileBatchSources({
    schoolId: args.schoolId,
    academicYearId: classGroup.academicYearId,
    gradeLevelId: classGroup.gradeLevelId,
    classGroupId: classGroup.id,
    termId: period.termId,
    periodId: period.id,
    termStartDate: period.term.startDate,
    termEndDate: period.term.endDate,
    assignmentIds: classGroup.teachingAssignments.map((ta) => ta.id),
    studentIds: classGroup.enrollments.map((e) => e.studentId),
  });

  const rawPolicies = schoolPolicies.map(toRawPolicyRecord);
  const existingByStudent = new Map(existingCards.map((c) => [c.studentId, c]));
  const dimNameMap = new Map(PROFILE_DIMENSIONS_SEED.map((d) => [d.code, d.name]));
  const policyBySubject = buildPolicyMap({
    teachingAssignments: classGroup.teachingAssignments,
    gradeSubjects,
    rawPolicies,
    defaultCurriculum: classGroup.academicYear.curriculumType,
    schoolLevel: args.schoolLevel,
  });

  return prisma.$transaction(async (tx) =>
    batchCompileClassCards(tx, {
      schoolId: args.schoolId,
      periodId: period.id,
      classGroupId: classGroup.id,
      curriculumType: classGroup.academicYear.curriculumType,
      enrollments: classGroup.enrollments,
      existingByStudent,
      teachingAssignments: classGroup.teachingAssignments,
      policyBySubject,
      assessmentsByAssignment: groupByKey(assessments, (a) => a.teachingAssignmentId),
      absencesByStudent: buildAbsenceMapFromGroups(attendanceGroups),
      cocurricularsByStudent: groupByKey(cocurriculars, (c) => c.studentId),
      extrasByStudent: groupByKey(extraMembers, (m) => m.studentId),
      dimNameMap,
    })
  );
}
