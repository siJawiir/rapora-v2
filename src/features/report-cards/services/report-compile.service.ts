import { PROFILE_DIMENSIONS_SEED } from "@/config/curriculum-presets";
import { toRawPolicyRecord } from "@/features/report-cards/services/report-compile-helpers";
import { compileSingleStudentCard } from "@/features/report-cards/services/report-compile-student";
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

  const assignmentIds = classGroup.teachingAssignments.map((ta) => ta.id);
  const studentIds = classGroup.enrollments.map((e) => e.studentId);

  const [
    gradeSubjects,
    assessments,
    attendances,
    cocurriculars,
    extraMembers,
    existingCards,
  ] = await Promise.all([
    prisma.gradeSubject.findMany({
      where: {
        schoolId: args.schoolId,
        academicYearId: classGroup.academicYearId,
        gradeLevelId: classGroup.gradeLevelId,
      },
      include: { gradingPolicy: true },
    }),
    assignmentIds.length > 0
      ? prisma.assessment.findMany({
          where: {
            schoolId: args.schoolId,
            teachingAssignmentId: { in: assignmentIds },
            termId: period.termId,
          },
          include: {
            objectives: { include: { learningObjective: true } },
            scores: true,
          },
        })
      : Promise.resolve([]),
    prisma.attendance.findMany({
      where: {
        schoolId: args.schoolId,
        enrollment: { classGroupId: classGroup.id, status: "ACTIVE" },
        date: { gte: period.term.startDate, lte: period.term.endDate },
      },
      select: { studentId: true, status: true },
    }),
    studentIds.length > 0
      ? prisma.cocurricularAssessment.findMany({
          where: { studentId: { in: studentIds }, activity: { schoolId: args.schoolId, termId: period.termId } },
          select: { studentId: true, dimensionCode: true, rating: true },
        })
      : Promise.resolve([]),
    studentIds.length > 0
      ? prisma.extracurricularMember.findMany({
          where: { studentId: { in: studentIds }, academicYearId: classGroup.academicYearId },
          include: { assessments: { where: { termId: period.termId }, take: 1 } },
        })
      : Promise.resolve([]),
    prisma.reportCard.findMany({
      where: { schoolId: args.schoolId, reportPeriodId: period.id, classGroupId: classGroup.id },
      include: { subjects: true },
    }),
  ]);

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

  let compiledCount = 0;
  let skippedFinalCount = 0;

  await prisma.$transaction(async (tx) => {
    for (const en of classGroup.enrollments) {
      const prevCard = existingByStudent.get(en.studentId);
      if (
        prevCard &&
        (prevCard.status === "APPROVED" || prevCard.status === "PUBLISHED")
      ) {
        skippedFinalCount++;
        continue;
      }
      await compileSingleStudentCard(tx, {
        schoolId: args.schoolId,
        periodId: period.id,
        classGroupId: classGroup.id,
        curriculumType: classGroup.academicYear.curriculumType,
        enrollment: en,
        prevCard,
        teachingAssignments: classGroup.teachingAssignments,
        policyBySubject,
        assessments,
        attendances,
        cocurriculars,
        extraMembers,
        dimNameMap,
      });
      compiledCount++;
    }
  });

  return { compiledCount, skippedFinalCount };
}
