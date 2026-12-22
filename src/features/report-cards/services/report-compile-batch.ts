import type { Prisma } from "@/generated/prisma/client";
import {
  buildStudentCocurricularPayload,
  buildSubjectScoresPayload,
  toAssessmentScoreInputs,
  type CompiledAssessmentSource,
  type PrevReportCardSubject,
} from "@/features/report-cards/services/report-compile-helpers";
import { calculateStudentSubjectGrade } from "@/lib/grading/grading-engine";
import type { GradingPolicyConfig } from "@/lib/grading/grading-types";
import { emptyToNull } from "@/lib/utils";

export interface AbsenceCounts {
  sickDays: number;
  permitDays: number;
  absentDays: number;
}

export interface BatchCompileArgs {
  schoolId: string;
  periodId: string;
  classGroupId: string;
  curriculumType: "KURIKULUM_NASIONAL" | "KURIKULUM_2013" | "CUSTOM";
  enrollments: readonly {
    id: string;
    studentId: string;
    student: { id: string; fullName: string; nickname: string | null };
  }[];
  existingByStudent: ReadonlyMap<
    string,
    { id: string; status: string; subjects: (PrevReportCardSubject & { id: string })[] }
  >;
  teachingAssignments: readonly { id: string; subjectId: string }[];
  policyBySubject: ReadonlyMap<
    string,
    { policy: GradingPolicyConfig; kkm: number | null; order: number }
  >;
  assessmentsByAssignment: ReadonlyMap<string, CompiledAssessmentSource[]>;
  absencesByStudent: ReadonlyMap<string, AbsenceCounts>;
  cocurricularsByStudent: ReadonlyMap<
    string,
    { studentId: string; dimensionCode: string; rating: string }[]
  >;
  extrasByStudent: ReadonlyMap<
    string,
    {
      extracurricularId: string;
      assessments: { predicate: string; description: string | null }[];
    }[]
  >;
  dimNameMap: ReadonlyMap<string, string>;
}

const ZERO_ABSENCE: AbsenceCounts = { sickDays: 0, permitDays: 0, absentDays: 0 };
const CHUNK_SIZE = 15;

export function buildAbsenceMapFromGroups(
  groups: readonly { studentId: string; status: string; _count: { _all: number } }[]
): Map<string, AbsenceCounts> {
  const map = new Map<string, AbsenceCounts>();
  for (const grp of groups) {
    const count = grp._count._all;
    const cur = map.get(grp.studentId) ?? { sickDays: 0, permitDays: 0, absentDays: 0 };
    if (grp.status === "SICK") cur.sickDays += count;
    else if (grp.status === "PERMIT") cur.permitDays += count;
    else if (grp.status === "ABSENT") cur.absentDays += count;
    map.set(grp.studentId, cur);
  }
  return map;
}

async function runInChunks<T>(
  items: readonly T[],
  fn: (item: T) => Promise<unknown>
): Promise<void> {
  for (let i = 0; i < items.length; i += CHUNK_SIZE) {
    await Promise.all(items.slice(i, i + CHUNK_SIZE).map(fn));
  }
}

async function syncBaseReportCards(
  tx: Prisma.TransactionClient,
  args: BatchCompileArgs,
  editableEnrollments: BatchCompileArgs["enrollments"]
): Promise<Map<string, string>> {
  const cardsToCreate: Prisma.ReportCardCreateManyInput[] = [];
  const cardUpdates: {
    id: string;
    enrollmentId: string;
    status: "DRAFT" | "IN_REVIEW" | "REVISION_REQUESTED" | "SUBMITTED";
    absences: AbsenceCounts;
  }[] = [];

  for (const en of editableEnrollments) {
    const absences = args.absencesByStudent.get(en.studentId) ?? ZERO_ABSENCE;
    const prev = args.existingByStudent.get(en.studentId);
    if (!prev) {
      cardsToCreate.push({
        schoolId: args.schoolId,
        reportPeriodId: args.periodId,
        studentId: en.studentId,
        enrollmentId: en.id,
        classGroupId: args.classGroupId,
        curriculumType: args.curriculumType,
        status: "IN_REVIEW",
        ...absences,
      });
    } else {
      const nextStatus =
        prev.status === "DRAFT"
          ? "IN_REVIEW"
          : (prev.status as "IN_REVIEW" | "REVISION_REQUESTED" | "SUBMITTED");
      cardUpdates.push({ id: prev.id, enrollmentId: en.id, status: nextStatus, absences });
    }
  }

  if (cardsToCreate.length > 0) {
    await tx.reportCard.createMany({ data: cardsToCreate, skipDuplicates: true });
  }
  await runInChunks(cardUpdates, (item) =>
    tx.reportCard.update({
      where: { id: item.id },
      data: {
        enrollmentId: item.enrollmentId,
        classGroupId: args.classGroupId,
        status: item.status,
        ...item.absences,
      },
    })
  );

  const cards = await tx.reportCard.findMany({
    where: {
      schoolId: args.schoolId,
      reportPeriodId: args.periodId,
      studentId: { in: editableEnrollments.map((en) => en.studentId) },
    },
    select: { id: true, studentId: true },
  });
  return new Map(cards.map((c) => [c.studentId, c.id]));
}

export async function batchCompileClassCards(
  tx: Prisma.TransactionClient,
  args: BatchCompileArgs
): Promise<{ compiledCount: number; skippedFinalCount: number }> {
  const editableEnrollments = args.enrollments.filter((en) => {
    const prev = args.existingByStudent.get(en.studentId);
    return !prev || (prev.status !== "APPROVED" && prev.status !== "PUBLISHED");
  });
  const skippedFinalCount = args.enrollments.length - editableEnrollments.length;
  if (editableEnrollments.length === 0) {
    return { compiledCount: 0, skippedFinalCount };
  }

  const cardIdByStudent = await syncBaseReportCards(tx, args, editableEnrollments);

  const subjectCreates: Prisma.ReportCardSubjectCreateManyInput[] = [];
  const subjectUpdates: { id: string; data: Prisma.ReportCardSubjectUncheckedUpdateInput }[] = [];
  const cocurrCreates: Prisma.ReportCardCocurricularCreateManyInput[] = [];
  const extraCreates: Prisma.ReportCardExtracurricularCreateManyInput[] = [];
  const editableCardIds: string[] = [];

  for (const en of editableEnrollments) {
    const cardId = cardIdByStudent.get(en.studentId);
    if (!cardId) continue;
    editableCardIds.push(cardId);
    const prev = args.existingByStudent.get(en.studentId);
    const prevSubMap = new Map((prev?.subjects ?? []).map((s) => [s.subjectId, s]));
    const callName =
      emptyToNull(en.student.nickname) ??
      en.student.fullName.trim().split(/\s+/).at(0) ??
      en.student.fullName;

    for (const ta of args.teachingAssignments) {
      const meta = args.policyBySubject.get(ta.subjectId);
      if (!meta) continue;
      const taAssessments = args.assessmentsByAssignment.get(ta.id) ?? [];
      const calc = calculateStudentSubjectGrade({
        studentCallName: callName,
        policy: meta.policy,
        scores: toAssessmentScoreInputs(taAssessments, en.studentId),
        kkmOverride: meta.kkm,
      });
      const prevSub = prevSubMap.get(ta.subjectId);
      const fields = buildSubjectScoresPayload({ meta, calc, prevSub });
      if (!prevSub) {
        subjectCreates.push({
          reportCardId: cardId,
          subjectId: ta.subjectId,
          teachingAssignmentId: ta.id,
          calcDetails: calc as unknown as Prisma.InputJsonValue,
          ...fields,
        });
      } else {
        subjectUpdates.push({
          id: prevSub.id,
          data: {
            teachingAssignmentId: ta.id,
            calcDetails: calc as unknown as Prisma.InputJsonValue,
            ...fields,
          },
        });
      }
    }

    const cocurr = buildStudentCocurricularPayload(
      args.cocurricularsByStudent.get(en.studentId) ?? [],
      en.studentId,
      callName,
      args.dimNameMap
    );
    if (cocurr) {
      cocurrCreates.push({
        reportCardId: cardId,
        description: cocurr.description,
        ratings: cocurr.ratings,
      });
    }

    for (const m of args.extrasByStudent.get(en.studentId) ?? []) {
      const latest = m.assessments.at(0);
      if (!latest) continue;
      extraCreates.push({
        reportCardId: cardId,
        extracurricularId: m.extracurricularId,
        predicate: latest.predicate,
        description: latest.description,
      });
    }
  }

  if (subjectCreates.length > 0) {
    await tx.reportCardSubject.createMany({ data: subjectCreates, skipDuplicates: true });
  }
  await runInChunks(subjectUpdates, (u) =>
    tx.reportCardSubject.update({ where: { id: u.id }, data: u.data })
  );

  if (editableCardIds.length > 0) {
    await tx.reportCardCocurricular.deleteMany({
      where: { reportCardId: { in: editableCardIds } },
    });
    if (cocurrCreates.length > 0) {
      await tx.reportCardCocurricular.createMany({ data: cocurrCreates });
    }
    await tx.reportCardExtracurricular.deleteMany({
      where: { reportCardId: { in: editableCardIds } },
    });
    if (extraCreates.length > 0) {
      await tx.reportCardExtracurricular.createMany({ data: extraCreates });
    }
  }

  return { compiledCount: editableCardIds.length, skippedFinalCount };
}
