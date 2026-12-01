import Decimal from "decimal.js";
import type {
  AssessmentScoreInput,
  CalculatedDomainScore,
  GradingPolicyConfig,
  PredicateRange,
} from "./grading-types";

export function normalizeAndApplyRemedial(
  rawScore: number,
  maxScore: number,
  remedialScore: number | null | undefined,
  remedialRule: GradingPolicyConfig["remedialRule"],
  kktp: number
): Decimal {
  const safeMax = maxScore > 0 ? new Decimal(maxScore) : new Decimal(100);
  const normalizedBase = new Decimal(rawScore).div(safeMax).mul(100);

  if (remedialScore === null || remedialScore === undefined) {
    return normalizedBase;
  }

  const normalizedRem = new Decimal(remedialScore).div(safeMax).mul(100);

  switch (remedialRule) {
    case "REPLACE":
      return normalizedRem;
    case "MAX":
      return Decimal.max(normalizedBase, normalizedRem);
    case "CAP_AT_KKTP": {
      const cap = new Decimal(kktp);
      const improved = Decimal.max(normalizedBase, normalizedRem);
      return Decimal.min(improved, cap);
    }
  }
}

export function resolvePredicate(
  score: number | null,
  ranges?: PredicateRange[] | null
): { code: string | null; label: string | null } {
  if (score === null || !ranges || ranges.length === 0) {
    return { code: null, label: null };
  }
  const sorted = [...ranges].sort((a, b) => b.min - a.min);
  for (const r of sorted) {
    if (score >= r.min) {
      return { code: r.code, label: r.label };
    }
  }
  const last = sorted[sorted.length - 1];
  return { code: last.code, label: last.label };
}

export function buildAutoDescription(
  studentCallName: string,
  objectiveScores: CalculatedDomainScore["objectiveScores"],
  prefix = ""
): string {
  if (objectiveScores.length === 0) return "";
  const sorted = [...objectiveScores].sort((a, b) => b.average - a.average);
  const highest = sorted[0];
  const lowest = sorted[sorted.length - 1];

  const parts: string[] = [];
  if (highest.achieved) {
    parts.push(
      `${studentCallName} menunjukkan penguasaan yang baik${prefix} dalam ${highest.description.charAt(0).toLowerCase()}${highest.description.slice(1)}.`
    );
  }
  if (!lowest.achieved && lowest.id !== highest.id) {
    parts.push(
      `Perlu penguatan dan pendampingan${prefix} dalam ${lowest.description.charAt(0).toLowerCase()}${lowest.description.slice(1)}.`
    );
  } else if (!lowest.achieved && lowest.id === highest.id) {
    parts.push(
      `${studentCallName} masih memerlukan pendampingan${prefix} dalam ${lowest.description.charAt(0).toLowerCase()}${lowest.description.slice(1)}.`
    );
  }

  return parts.join(" ");
}

export function computeObjectiveScores(
  effectiveEntries: (AssessmentScoreInput & { effectiveScore: Decimal })[],
  defaultKktp: number
): CalculatedDomainScore["objectiveScores"] {
  const objectiveMap = new Map<
    string,
    { code: string; description: string; kktp: number; scores: Decimal[] }
  >();

  for (const entry of effectiveEntries) {
    for (const obj of entry.objectives) {
      const existing = objectiveMap.get(obj.id) ?? {
        code: obj.code,
        description: obj.description,
        kktp: obj.kktp ?? defaultKktp,
        scores: [],
      };
      existing.scores.push(entry.effectiveScore);
      objectiveMap.set(obj.id, existing);
    }
  }

  return Array.from(objectiveMap.entries()).map(([id, info]) => {
    const avg = Number(
      info.scores
        .reduce((a, b) => a.plus(b), new Decimal(0))
        .div(info.scores.length)
        .toFixed(2)
    );
    return {
      id,
      code: info.code,
      description: info.description,
      average: avg,
      kktp: info.kktp,
      achieved: avg >= info.kktp,
    };
  });
}
