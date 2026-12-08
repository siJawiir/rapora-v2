import type { Prisma } from "@/generated/prisma/client";
import {
  buildStudentCocurricularPayload,
  buildSubjectScoresPayload,
  countStudentAbsences,
  toAssessmentScoreInputs,
  type CompiledAssessmentSource,
  type PrevReportCardSubject,
} from "@/features/report-cards/services/report-compile-helpers";
import { calculateStudentSubjectGrade } from "@/lib/grading/grading-engine";
import type { GradingPolicyConfig } from "@/lib/grading/grading-types";
import { emptyToNull } from "@/lib/utils";

export interface StudentCompileContext {
  schoolId: string;
  periodId: string;
  classGroupId: string;
  curriculumType: "KURIKULUM_NASIONAL" | "KURIKULUM_2013" | "CUSTOM";
  enrollment: {
    id: string;
    studentId: string;
    student: { id: string; fullName: string; nickname: string | null };
  };
  prevCard:
    | {
        status: string;
        subjects: PrevReportCardSubject[];
      }
    | undefined;
  teachingAssignments: readonly { id: string; subjectId: string }[];
  policyBySubject: ReadonlyMap<
    string,
    { policy: GradingPolicyConfig; kkm: number | null; order: number }
  >;
  assessments: readonly CompiledAssessmentSource[];
  attendances: readonly { studentId: string; status: string }[];
  cocurriculars: readonly {
    studentId: string;
    dimensionCode: string;
    rating: string;
  }[];
  extraMembers: readonly {
    studentId: string;
    extracurricularId: string;
    assessments: { predicate: string; description: string | null }[];
  }[];
  dimNameMap: ReadonlyMap<string, string>;
}

export async function compileSingleStudentCard(
  tx: Prisma.TransactionClient,
  ctx: StudentCompileContext
): Promise<void> {
  const { enrollment, prevCard } = ctx;
  const absences = countStudentAbsences(ctx.attendances, enrollment.studentId);
  const card = await tx.reportCard.upsert({
    where: {
      reportPeriodId_studentId: {
        reportPeriodId: ctx.periodId,
        studentId: enrollment.studentId,
      },
    },
    create: {
      schoolId: ctx.schoolId,
      reportPeriodId: ctx.periodId,
      studentId: enrollment.studentId,
      enrollmentId: enrollment.id,
      classGroupId: ctx.classGroupId,
      curriculumType: ctx.curriculumType,
      status: "IN_REVIEW",
      ...absences,
    },
    update: {
      enrollmentId: enrollment.id,
      classGroupId: ctx.classGroupId,
      status:
        prevCard?.status === "DRAFT" || !prevCard
          ? "IN_REVIEW"
          : (prevCard.status as never),
      ...absences,
    },
  });

  const callName =
    emptyToNull(enrollment.student.nickname) ??
    enrollment.student.fullName.trim().split(/\s+/).at(0) ??
    enrollment.student.fullName;
  const prevSubMap = new Map(
    (prevCard?.subjects ?? []).map((s) => [s.subjectId, s])
  );

  for (const ta of ctx.teachingAssignments) {
    const meta = ctx.policyBySubject.get(ta.subjectId);
    if (!meta) continue;
    const taAssessments = ctx.assessments.filter(
      (a) => a.teachingAssignmentId === ta.id
    );
    const calc = calculateStudentSubjectGrade({
      studentCallName: callName,
      policy: meta.policy,
      scores: toAssessmentScoreInputs(taAssessments, enrollment.studentId),
      kkmOverride: meta.kkm,
    });
    const fields = buildSubjectScoresPayload({
      meta,
      calc,
      prevSub: prevSubMap.get(ta.subjectId),
    });

    await tx.reportCardSubject.upsert({
      where: {
        reportCardId_subjectId: { reportCardId: card.id, subjectId: ta.subjectId },
      },
      create: {
        reportCardId: card.id,
        subjectId: ta.subjectId,
        teachingAssignmentId: ta.id,
        calcDetails: calc as never,
        ...fields,
      },
      update: {
        teachingAssignmentId: ta.id,
        calcDetails: calc as never,
        ...fields,
      },
    });
  }

  const cocurr = buildStudentCocurricularPayload(
    ctx.cocurriculars,
    enrollment.studentId,
    callName,
    ctx.dimNameMap
  );
  if (cocurr) {
    await tx.reportCardCocurricular.upsert({
      where: { reportCardId: card.id },
      create: {
        reportCardId: card.id,
        description: cocurr.description,
        ratings: cocurr.ratings as never,
      },
      update: {
        description: cocurr.description,
        ratings: cocurr.ratings as never,
      },
    });
  }

  const studentExtras = ctx.extraMembers
    .filter((m) => m.studentId === enrollment.studentId && m.assessments.length > 0)
    .map((m) => ({
      reportCardId: card.id,
      extracurricularId: m.extracurricularId,
      predicate: m.assessments[0].predicate,
      description: m.assessments[0].description,
    }));
  await tx.reportCardExtracurricular.deleteMany({
    where: { reportCardId: card.id },
  });
  if (studentExtras.length > 0) {
    await tx.reportCardExtracurricular.createMany({ data: studentExtras });
  }
}
