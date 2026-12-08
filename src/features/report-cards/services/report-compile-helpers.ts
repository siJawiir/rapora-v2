import { buildCocurricularSummaryText } from "@/features/report-cards/utils/report-card-helpers";
import { emptyToNull } from "@/lib/utils";
import type {
  AssessmentScoreInput,
  GradingCalculationResult,
  GradingPolicyConfig,
} from "@/lib/grading/grading-types";
import type { RawGradingPolicyRecord } from "@/lib/grading/policy-utils";

export function toRawPolicyRecord(p: {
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

export function countStudentAbsences(
  attendances: readonly { studentId: string; status: string }[],
  studentId: string
): { sickDays: number; permitDays: number; absentDays: number } {
  let sickDays = 0;
  let permitDays = 0;
  let absentDays = 0;
  for (const att of attendances) {
    if (att.studentId !== studentId) continue;
    if (att.status === "SICK") sickDays++;
    else if (att.status === "PERMIT") permitDays++;
    else if (att.status === "ABSENT") absentDays++;
  }
  return { sickDays, permitDays, absentDays };
}

export interface CompiledAssessmentSource {
  id: string;
  teachingAssignmentId: string;
  purpose: "FORMATIVE" | "SUMMATIVE";
  domain: "GENERAL" | "KI3_KNOWLEDGE" | "KI4_SKILL";
  componentKey: string | null;
  date: Date;
  maxScore: unknown;
  weight: unknown;
  scores: {
    studentId: string;
    score: unknown;
    remedialScore: unknown;
    isExcused: boolean;
  }[];
  objectives: {
    learningObjective: {
      id: string;
      code: string;
      description: string;
      kktp: unknown;
    };
  }[];
}

export function toAssessmentScoreInputs(
  taAssessments: readonly CompiledAssessmentSource[],
  studentId: string
): AssessmentScoreInput[] {
  return taAssessments.map((a) => {
    const sc = a.scores.find((s) => s.studentId === studentId);
    return {
      assessmentId: a.id,
      purpose: a.purpose,
      domain: a.domain,
      componentKey: a.componentKey,
      date: a.date,
      maxScore: Number(a.maxScore),
      weight: Number(a.weight),
      score: sc?.score !== null && sc?.score !== undefined ? Number(sc.score) : null,
      remedialScore:
        sc?.remedialScore !== null && sc?.remedialScore !== undefined
          ? Number(sc.remedialScore)
          : null,
      isExcused: sc?.isExcused ?? false,
      objectives: a.objectives.map((o) => ({
        id: o.learningObjective.id,
        code: o.learningObjective.code,
        description: o.learningObjective.description,
        kktp:
          o.learningObjective.kktp !== null
            ? Number(o.learningObjective.kktp)
            : null,
      })),
    };
  });
}

export interface PrevReportCardSubject {
  subjectId: string;
  descriptionSource: "AUTO" | "AI" | "MANUAL" | "AI_EDITED";
  description: string | null;
  knowledgeDescription: string | null;
  skillDescription: string | null;
}

export function buildSubjectScoresPayload(args: {
  meta: { policy: GradingPolicyConfig; kkm: number | null; order: number };
  calc: GradingCalculationResult;
  prevSub: PrevReportCardSubject | undefined;
}): {
  reportOrder: number;
  kkm: number | null;
  finalScore: number | null;
  predicate: string | null;
  description: string | null;
  knowledgeScore: number | null;
  knowledgePredicate: string | null;
  knowledgeDescription: string | null;
  skillScore: number | null;
  skillPredicate: string | null;
  skillDescription: string | null;
} {
  const { meta, calc, prevSub } = args;
  const keepEdited =
    prevSub !== undefined && prevSub.descriptionSource !== "AUTO";
  return {
    reportOrder: meta.order,
    kkm: meta.kkm,
    finalScore: calc.general?.finalScore ?? null,
    predicate: calc.general?.predicate ?? null,
    description: keepEdited
      ? prevSub.description
      : emptyToNull(calc.general?.autoDescription),
    knowledgeScore: calc.knowledge?.finalScore ?? null,
    knowledgePredicate: calc.knowledge?.predicate ?? null,
    knowledgeDescription: keepEdited
      ? prevSub.knowledgeDescription
      : emptyToNull(calc.knowledge?.autoDescription),
    skillScore: calc.skill?.finalScore ?? null,
    skillPredicate: calc.skill?.predicate ?? null,
    skillDescription: keepEdited
      ? prevSub.skillDescription
      : emptyToNull(calc.skill?.autoDescription),
  };
}

export function buildStudentCocurricularPayload(
  cocurriculars: readonly {
    studentId: string;
    dimensionCode: string;
    rating: string;
  }[],
  studentId: string,
  callName: string,
  dimNameMap: ReadonlyMap<string, string>
): { description: string; ratings: { dimensionCode: string; dimensionName: string; rating: string }[] } | null {
  const items = cocurriculars
    .filter((c) => c.studentId === studentId)
    .map((c) => ({
      dimensionCode: c.dimensionCode,
      dimensionName: dimNameMap.get(c.dimensionCode) ?? c.dimensionCode,
      rating: c.rating,
    }));
  if (items.length === 0) return null;
  return {
    description: buildCocurricularSummaryText(callName, items),
    ratings: items,
  };
}
