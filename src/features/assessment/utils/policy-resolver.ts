import type {
  GradebookAssessmentCol,
  GradebookObjectiveOption,
  GradebookScoreCell,
} from "@/features/assessment/types/assessment.types";
import { calculateStudentSubjectGrade } from "@/lib/grading/grading-engine";
import type {
  AssessmentScoreInput,
  GradingCalculationResult,
  GradingPolicyConfig,
} from "@/lib/grading/grading-types";

export {
  parseDateKeyToUtc,
  parsePolicyComponents,
  parsePredicateRanges,
  resolveGradingPolicyConfig,
  type RawGradingPolicyRecord,
} from "@/lib/grading/policy-utils";

export function buildStudentLiveGrade(args: {
  studentCallName: string;
  policy: GradingPolicyConfig;
  kkmOverride?: number | null;
  assessments: readonly GradebookAssessmentCol[];
  objectives: readonly GradebookObjectiveOption[];
  cellValues: Partial<Record<string, GradebookScoreCell>>;
}): GradingCalculationResult {
  const objById = new Map(args.objectives.map((o) => [o.id, o]));
  const inputs: AssessmentScoreInput[] = args.assessments.map((a) => {
    const cell = args.cellValues[a.id];
    const linkedObjectives = a.objectiveIds
      .map((id) => objById.get(id))
      .filter((o): o is GradebookObjectiveOption => o !== undefined)
      .map((o) => ({
        id: o.id,
        code: o.code,
        description: o.description,
        kktp: o.kktp,
      }));

    return {
      assessmentId: a.id,
      purpose: a.purpose,
      domain: a.domain,
      componentKey: a.componentKey,
      date: new Date(`${a.date}T00:00:00.000Z`),
      maxScore: a.maxScore,
      weight: a.weight,
      score: cell?.score ?? null,
      remedialScore: cell?.remedialScore ?? null,
      isExcused: cell?.isExcused ?? false,
      objectives: linkedObjectives,
    };
  });

  return calculateStudentSubjectGrade({
    studentCallName: args.studentCallName,
    policy: args.policy,
    scores: inputs,
    kkmOverride: args.kkmOverride,
  });
}
