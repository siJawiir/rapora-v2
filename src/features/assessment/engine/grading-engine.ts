import Decimal from "decimal.js";

export interface PolicyComponent {
  key: string;
  label: string;
  weight: number;
  domain?: "GENERAL" | "KI3_KNOWLEDGE" | "KI4_SKILL";
}

export interface PredicateRange {
  min: number;
  code: string;
  label: string;
}

export interface GradingPolicyConfig {
  curriculumType: "KURIKULUM_NASIONAL" | "KURIKULUM_2013" | "CUSTOM";
  scaleType: "NUMERIC_100" | "QUALITATIVE" | "K13_DUAL";
  components: PolicyComponent[];
  aggregation: "WEIGHTED_AVERAGE" | "AVERAGE" | "LATEST" | "HIGHEST";
  remedialRule: "REPLACE" | "CAP_AT_KKTP" | "MAX";
  defaultKktp: number | null;
  roundingDecimals: number;
  predicateRanges?: PredicateRange[] | null;
}

export interface AssessmentScoreInput {
  assessmentId: string;
  purpose: "FORMATIVE" | "SUMMATIVE";
  domain: "GENERAL" | "KI3_KNOWLEDGE" | "KI4_SKILL";
  componentKey: string | null;
  date: Date;
  maxScore: number;
  weight: number;
  score: number | null;
  remedialScore?: number | null;
  isExcused?: boolean;
  objectives: Array<{ id: string; code: string; description: string; kktp?: number | null }>;
}

export interface CalculatedDomainScore {
  finalScore: number | null;
  predicate: string | null;
  predicateLabel: string | null;
  componentAverages: Record<string, number>;
  objectiveScores: Array<{
    id: string;
    code: string;
    description: string;
    average: number;
    kktp: number;
    achieved: boolean;
  }>;
  autoDescription: string;
}

export interface GradingCalculationResult {
  mode: "NUMERIC_100" | "QUALITATIVE" | "K13_DUAL";
  general?: CalculatedDomainScore;
  knowledge?: CalculatedDomainScore;
  skill?: CalculatedDomainScore;
}

function normalizeAndApplyRemedial(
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

function resolvePredicate(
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

function buildAutoDescription(
  studentCallName: string,
  objectiveScores: CalculatedDomainScore["objectiveScores"],
  prefix = ""
): string {
  if (objectiveScores.length === 0) return "";
  const sorted = [...objectiveScores].sort((a, b) => b.average - a.average);
  const highest = sorted[0];
  const lowest = sorted[sorted.length - 1];

  const parts: string[] = [];
  if (highest && highest.achieved) {
    parts.push(
      `${studentCallName} menunjukkan penguasaan yang baik${prefix} dalam ${highest.description.charAt(0).toLowerCase()}${highest.description.slice(1)}.`
    );
  }
  if (lowest && !lowest.achieved && lowest.id !== highest?.id) {
    parts.push(
      `Perlu penguatan dan pendampingan${prefix} dalam ${lowest.description.charAt(0).toLowerCase()}${lowest.description.slice(1)}.`
    );
  } else if (lowest && !lowest.achieved && lowest.id === highest?.id) {
    parts.push(
      `${studentCallName} masih memerlukan pendampingan${prefix} dalam ${lowest.description.charAt(0).toLowerCase()}${lowest.description.slice(1)}.`
    );
  }

  return parts.join(" ");
}

function calculateSingleDomain(
  studentCallName: string,
  inputs: AssessmentScoreInput[],
  components: PolicyComponent[],
  policy: GradingPolicyConfig,
  kkmOverride?: number | null,
  domainPrefix = ""
): CalculatedDomainScore {
  const kktp = kkmOverride ?? policy.defaultKktp ?? 75;

  // Sesuai Panduan Pembelajaran & Asesmen: hanya SUMMATIVE yang masuk nilai rapor
  const validSummative = inputs.filter(
    (item) =>
      item.purpose === "SUMMATIVE" &&
      !item.isExcused &&
      item.score !== null &&
      item.score !== undefined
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
      item.score!,
      item.maxScore,
      item.remedialScore,
      policy.remedialRule,
      kktp
    ),
  }));

  // Hitung rata-rata per komponen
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

  let finalDecimal: Decimal;
  if (totalWeight.gt(0)) {
    finalDecimal = weightedSum.div(totalWeight);
  } else {
    const sum = effectiveEntries.reduce(
      (acc, cur) => acc.plus(cur.effectiveScore),
      new Decimal(0)
    );
    finalDecimal = sum.div(effectiveEntries.length);
  }

  const finalScore = Number(finalDecimal.toFixed(policy.roundingDecimals));
  const predicate = resolvePredicate(finalScore, policy.predicateRanges);

  // Hitung capaian per TP / KD
  const objectiveMap = new Map<
    string,
    { code: string; description: string; kktp: number; scores: Decimal[] }
  >();

  for (const entry of effectiveEntries) {
    for (const obj of entry.objectives) {
      const existing = objectiveMap.get(obj.id) ?? {
        code: obj.code,
        description: obj.description,
        kktp: obj.kktp ?? kktp,
        scores: [],
      };
      existing.scores.push(entry.effectiveScore);
      objectiveMap.set(obj.id, existing);
    }
  }

  const objectiveScores = Array.from(objectiveMap.entries()).map(
    ([id, info]) => {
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
    }
  );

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

/**
 * Mesin Perhitungan Nilai Universal:
 * - NUMERIC_100: Kurikulum Nasional (SD/MI, SMP/MTs, SMA/MA, SMK/MAK)
 * - K13_DUAL: Kurikulum 2013 (KI-3 Pengetahuan & KI-4 Keterampilan terpisah)
 * - QUALITATIVE: PAUD/TK/RA (Naratif & ceklis perkembangan)
 */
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

    const knowledgeInputs = scores.filter(
      (s) => s.domain === "KI3_KNOWLEDGE" || s.domain === "GENERAL"
    );
    const skillInputs = scores.filter((s) => s.domain === "KI4_SKILL");

    return {
      mode: "K13_DUAL",
      knowledge: calculateSingleDomain(
        studentCallName,
        knowledgeInputs,
        knowledgeComponents,
        policy,
        kkmOverride,
        " pada aspek pengetahuan"
      ),
      skill: calculateSingleDomain(
        studentCallName,
        skillInputs,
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
