import { getAccessibleTeachingAssignments } from "@/features/assessment/repositories/assignment-list.repository";
import type {
  AssessmentAssignmentOption,
  GradebookPayload,
  GradebookScoreCell,
} from "@/features/assessment/types/assessment.types";
import {
  resolveGradingPolicyConfig,
  type RawGradingPolicyRecord,
} from "@/features/assessment/utils/policy-resolver";
import { prisma } from "@/server/db/prisma";

export { getAccessibleTeachingAssignments };

function toRawPolicy(p: {
  curriculumType: "KURIKULUM_NASIONAL" | "KURIKULUM_2013" | "CUSTOM";
  scaleType: "NUMERIC_100" | "QUALITATIVE" | "K13_DUAL";
  components: unknown;
  aggregation: "WEIGHTED_AVERAGE" | "AVERAGE" | "LATEST" | "HIGHEST";
  remedialRule: "REPLACE" | "CAP_AT_KKTP" | "MAX";
  defaultKktp: unknown;
  roundingDecimals: number;
  predicateRanges: unknown;
}): RawGradingPolicyRecord {
  return {
    curriculumType: p.curriculumType,
    scaleType: p.scaleType,
    components: p.components,
    aggregation: p.aggregation,
    remedialRule: p.remedialRule,
    defaultKktp: p.defaultKktp !== null ? Number(p.defaultKktp) : null,
    roundingDecimals: p.roundingDecimals,
    predicateRanges: p.predicateRanges,
  };
}

export async function getGradebookPayload(args: {
  schoolId: string;
  academicYearId: string;
  termId: string;
  assignment: AssessmentAssignmentOption;
  schoolLevel: string;
}): Promise<GradebookPayload | null> {
  const { assignment } = args;
  const [ta, objectives, rawAssessments, gradeSubject, schoolPolicies] =
    await Promise.all([
      prisma.teachingAssignment.findFirst({
        where: { id: assignment.id, schoolId: args.schoolId },
        include: {
          academicYear: { select: { curriculumType: true } },
          classGroup: {
            include: {
              enrollments: {
                where: { status: "ACTIVE" },
                include: {
                  student: {
                    select: {
                      id: true,
                      fullName: true,
                      nickname: true,
                      nis: true,
                      gender: true,
                    },
                  },
                },
                orderBy: [{ rollNumber: "asc" }, { student: { fullName: "asc" } }],
              },
            },
          },
        },
      }),
      prisma.learningObjective.findMany({
        where: {
          schoolId: args.schoolId,
          subjectId: assignment.subjectId,
          gradeLevelId: assignment.gradeLevelId,
          isActive: true,
        },
        orderBy: [{ order: "asc" }, { code: "asc" }],
      }),
      prisma.assessment.findMany({
        where: {
          schoolId: args.schoolId,
          teachingAssignmentId: assignment.id,
          termId: args.termId,
        },
        include: {
          objectives: {
            include: { learningObjective: { select: { id: true, code: true } } },
          },
          scores: {
            select: {
              studentId: true,
              score: true,
              qualitative: true,
              remedialScore: true,
              isExcused: true,
            },
          },
        },
        orderBy: [{ date: "asc" }, { createdAt: "asc" }],
      }),
      prisma.gradeSubject.findFirst({
        where: {
          schoolId: args.schoolId,
          academicYearId: args.academicYearId,
          gradeLevelId: assignment.gradeLevelId,
          subjectId: assignment.subjectId,
        },
        include: { gradingPolicy: true },
      }),
      prisma.gradingPolicy.findMany({ where: { schoolId: args.schoolId } }),
    ]);

  if (!ta) return null;

  const curriculumType =
    gradeSubject?.curriculumType ?? ta.academicYear.curriculumType;
  const policy = resolveGradingPolicyConfig({
    gradeSubjectPolicy: gradeSubject ? toRawPolicy(gradeSubject.gradingPolicy) : null,
    schoolPolicies: schoolPolicies.map(toRawPolicy),
    curriculumType,
    subjectKind: assignment.subjectKind,
    schoolLevel: args.schoolLevel,
  });

  const cellMap = new Map<string, Partial<Record<string, GradebookScoreCell>>>();
  for (const a of rawAssessments) {
    for (const sc of a.scores) {
      const studentCells = cellMap.get(sc.studentId) ?? {};
      studentCells[a.id] = {
        score: sc.score !== null ? Number(sc.score) : null,
        qualitative: sc.qualitative,
        remedialScore: sc.remedialScore !== null ? Number(sc.remedialScore) : null,
        isExcused: sc.isExcused,
      };
      cellMap.set(sc.studentId, studentCells);
    }
  }

  return {
    assignment,
    curriculumType,
    policy,
    kkmOverride: gradeSubject?.kkm !== null && gradeSubject?.kkm !== undefined ? Number(gradeSubject.kkm) : null,
    objectives: objectives.map((o) => ({
      id: o.id,
      code: o.code,
      description: o.description,
      kktp: o.kktp !== null ? Number(o.kktp) : null,
      domain: o.domain,
    })),
    assessments: rawAssessments.map((a) => ({
      id: a.id,
      title: a.title,
      purpose: a.purpose,
      domain: a.domain,
      componentKey: a.componentKey,
      technique: a.technique,
      date: a.date.toISOString().slice(0, 10),
      maxScore: Number(a.maxScore),
      weight: Number(a.weight),
      objectiveIds: a.objectives.map((o) => o.learningObjective.id),
      objectiveCodes: a.objectives.map((o) => o.learningObjective.code),
    })),
    students: ta.classGroup.enrollments.map((en) => {
      const fallbackCall = en.student.fullName.trim().split(/\s+/).at(0) ?? en.student.fullName;
      return {
        enrollmentId: en.id,
        studentId: en.student.id,
        rollNumber: en.rollNumber,
        fullName: en.student.fullName,
        callName: en.student.nickname?.trim() ? en.student.nickname : fallbackCall,
        nis: en.student.nis,
        gender: en.student.gender,
        scoresByAssessment: cellMap.get(en.student.id) ?? {},
      };
    }),
  };
}
