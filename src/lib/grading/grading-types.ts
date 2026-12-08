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
  objectives: {
    id: string;
    code: string;
    description: string;
    kktp?: number | null;
  }[];
}

export interface CalculatedDomainScore {
  finalScore: number | null;
  predicate: string | null;
  predicateLabel: string | null;
  componentAverages: Record<string, number>;
  objectiveScores: {
    id: string;
    code: string;
    description: string;
    average: number;
    kktp: number;
    achieved: boolean;
  }[];
  autoDescription: string;
}

export interface GradingCalculationResult {
  mode: "NUMERIC_100" | "QUALITATIVE" | "K13_DUAL";
  general?: CalculatedDomainScore;
  knowledge?: CalculatedDomainScore;
  skill?: CalculatedDomainScore;
}
