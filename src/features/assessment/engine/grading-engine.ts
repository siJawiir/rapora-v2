import Decimal from "decimal.js";
import {
  buildAutoDescription,
  computeObjectiveScores,
  normalizeAndApplyRemedial,
  resolvePredicate,
} from "./grading-helpers";
import type {
  AssessmentScoreInput,
  CalculatedDomainScore,
  GradingCalculationResult,
  GradingPolicyConfig,
  PolicyComponent,
  PredicateRange,
} from "./grading-types";

export type {
  AssessmentScoreInput,
  CalculatedDomainScore,
  GradingCalculationResult,
  GradingPolicyConfig,
  PolicyComponent,
  PredicateRange,
};

function calculateSingleDomain(
  studentCallName: string,
  inputs: AssessmentScoreInput[],
  components: PolicyComponent[],
  policy: GradingPolicyConfig,
  kkmOverride?: number | null,
  domainPrefix = ""
): CalculatedDomainScore {
  const kktp = kkmOverride ?? policy.defaultKktp ?? 75;

  const validSummative = inputs.filter(
    (item): item is AssessmentScoreInput & { score: number } =>
      item.purpose === "SUMMATIVE" &&
      !item.isExcused &&
      typeof item.score === "number"
  );

  if (validSummative.length === 0) {
    return {
      finalScore: null,
      predicate: null,
      predicateLabel: null,
      componentAverages: {},
      objectiveScores: [],
      autoDescription: "",
    };
  }

  const effectiveEntries = validSummative.map((item) => ({
    ...item,
    effectiveScore: normalizeAndApplyRemedial(
      item.score,
      item.maxScore,
      item.remedialScore,
      policy.remedialRule,
      kktp
    ),
  }));

  const componentAverages: Record<string, number> = {};
  let weightedSum = new Decimal(0);
  let totalWeight = new Decimal(0);

  for (const comp of components) {
    const compItems = effectiveEntries.filter(
      (e) => e.componentKey === comp.key
    );
    if (compItems.length === 0) continue;

    let compScore: Decimal;
    if (policy.aggregation === "HIGHEST") {
      compScore = compItems.reduce(
        (max, cur) => Decimal.max(max, cur.effectiveScore),
        new Decimal(0)
      );
    } else if (policy.aggregation === "LATEST") {
      const latest = [...compItems].sort(
        (a, b) => b.date.getTime() - a.date.getTime()
      )[0];
      compScore = latest.effectiveScore;
    } else {
      const num = compItems.reduce(
        (acc, cur) => acc.plus(cur.effectiveScore.mul(cur.weight || 1)),
        new Decimal(0)
      );
      const den = compItems.reduce(
        (acc, cur) => acc.plus(cur.weight || 1),
        new Decimal(0)
      );
      compScore = num.div(den);
    }

    componentAverages[comp.key] = Number(compScore.toFixed(2));
    weightedSum = weightedSum.plus(compScore.mul(comp.weight));
    totalWeight = totalWeight.plus(comp.weight);
  }

  const finalDecimal = totalWeight.gt(0)
    ? weightedSum.div(totalWeight)
    : effectiveEntries
        .reduce((acc, cur) => acc.plus(cur.effectiveScore), new Decimal(0))
        .div(effectiveEntries.length);

  const finalScore = Number(finalDecimal.toFixed(policy.roundingDecimals));
  const predicate = resolvePredicate(finalScore, policy.predicateRanges);
  const objectiveScores = computeObjectiveScores(effectiveEntries, kktp);

  return {
    finalScore,
    predicate: predicate.code,
    predicateLabel: predicate.label,
    componentAverages,
    objectiveScores,
    autoDescription: buildAutoDescription(
      studentCallName,
      objectiveScores,
      domainPrefix
    ),
  };
}

export function calculateStudentSubjectGrade(args: {
  studentCallName: string;
  policy: GradingPolicyConfig;
  scores: AssessmentScoreInput[];
  kkmOverride?: number | null;
}): GradingCalculationResult {
  const { studentCallName, policy, scores, kkmOverride } = args;

  if (policy.scaleType === "QUALITATIVE") {
    return { mode: "QUALITATIVE" };
  }

  if (policy.scaleType === "K13_DUAL") {
    const knowledgeComponents = policy.components.filter(
      (c) => !c.domain || c.domain === "KI3_KNOWLEDGE"
    );
    const skillComponents = policy.components.filter(
      (c) => c.domain === "KI4_SKILL"
    );

    return {
      mode: "K13_DUAL",
      knowledge: calculateSingleDomain(
        studentCallName,
        scores.filter(
          (s) => s.domain === "KI3_KNOWLEDGE" || s.domain === "GENERAL"
        ),
        knowledgeComponents,
        policy,
        kkmOverride,
        " pada aspek pengetahuan"
      ),
      skill: calculateSingleDomain(
        studentCallName,
        scores.filter((s) => s.domain === "KI4_SKILL"),
        skillComponents,
        policy,
        kkmOverride,
        " pada aspek keterampilan"
      ),
    };
  }

  return {
    mode: "NUMERIC_100",
    general: calculateSingleDomain(
      studentCallName,
      scores,
      policy.components,
      policy,
      kkmOverride
    ),
  };
}
