import { GRADING_POLICY_PRESETS } from "@/config/curriculum-presets";
import type {
  GradingPolicyConfig,
  PolicyComponent,
  PredicateRange,
} from "./grading-types";

export interface RawGradingPolicyRecord {
  curriculumType: "KURIKULUM_NASIONAL" | "KURIKULUM_2013" | "CUSTOM";
  scaleType: "NUMERIC_100" | "QUALITATIVE" | "K13_DUAL";
  components: unknown;
  aggregation: "WEIGHTED_AVERAGE" | "AVERAGE" | "LATEST" | "HIGHEST";
  remedialRule: "REPLACE" | "CAP_AT_KKTP" | "MAX";
  defaultKktp: number | null;
  roundingDecimals: number;
  predicateRanges: unknown;
}

const PAUD_LEVELS = new Set(["PAUD_TPA", "PAUD_KB", "PAUD_TK", "RA"]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function parsePolicyComponents(raw: unknown): PolicyComponent[] {
  if (!Array.isArray(raw)) return [];
  const items: PolicyComponent[] = [];
  for (const entry of raw) {
    if (!isRecord(entry)) continue;
    const key = typeof entry.key === "string" ? entry.key : null;
    const label = typeof entry.label === "string" ? entry.label : null;
    const weight =
      typeof entry.weight === "number" && Number.isFinite(entry.weight)
        ? entry.weight
        : 0;
    if (!key || !label) continue;

    let domain: PolicyComponent["domain"];
    if (
      entry.domain === "GENERAL" ||
      entry.domain === "KI3_KNOWLEDGE" ||
      entry.domain === "KI4_SKILL"
    ) {
      domain = entry.domain;
    }
    items.push({ key, label, weight, domain });
  }
  return items;
}

export function parsePredicateRanges(raw: unknown): PredicateRange[] | null {
  if (!Array.isArray(raw)) return null;
  const ranges: PredicateRange[] = [];
  for (const entry of raw) {
    if (!isRecord(entry)) continue;
    const min =
      typeof entry.min === "number" && Number.isFinite(entry.min)
        ? entry.min
        : null;
    const code = typeof entry.code === "string" ? entry.code : null;
    const label = typeof entry.label === "string" ? entry.label : null;
    if (min === null || !code || !label) continue;
    ranges.push({ min, code, label });
  }
  return ranges.length > 0 ? ranges : null;
}

function toPolicyConfig(raw: RawGradingPolicyRecord): GradingPolicyConfig {
  return {
    curriculumType: raw.curriculumType,
    scaleType: raw.scaleType,
    components: parsePolicyComponents(raw.components),
    aggregation: raw.aggregation,
    remedialRule: raw.remedialRule,
    defaultKktp: raw.defaultKktp,
    roundingDecimals: raw.roundingDecimals,
    predicateRanges: parsePredicateRanges(raw.predicateRanges),
  };
}

export function resolveGradingPolicyConfig(args: {
  gradeSubjectPolicy?: RawGradingPolicyRecord | null;
  schoolPolicies: readonly RawGradingPolicyRecord[];
  curriculumType: "KURIKULUM_NASIONAL" | "KURIKULUM_2013" | "CUSTOM";
  subjectKind: string;
  schoolLevel: string;
}): GradingPolicyConfig {
  if (args.gradeSubjectPolicy) {
    return toPolicyConfig(args.gradeSubjectPolicy);
  }

  const isPaud =
    args.subjectKind === "PAUD_ELEMENT" || PAUD_LEVELS.has(args.schoolLevel);
  let desiredScale: GradingPolicyConfig["scaleType"] = "NUMERIC_100";
  if (isPaud) {
    desiredScale = "QUALITATIVE";
  } else if (args.curriculumType === "KURIKULUM_2013") {
    desiredScale = "K13_DUAL";
  }

  const matched =
    args.schoolPolicies.find((p) => p.scaleType === desiredScale) ??
    args.schoolPolicies.find((p) => p.curriculumType === args.curriculumType) ??
    args.schoolPolicies.at(0);

  if (matched) {
    return toPolicyConfig(matched);
  }

  const preset =
    GRADING_POLICY_PRESETS.find((p) => p.scaleType === desiredScale) ??
    GRADING_POLICY_PRESETS[0];

  return {
    curriculumType: preset.curriculumType,
    scaleType: preset.scaleType,
    components: parsePolicyComponents(preset.components),
    aggregation: "WEIGHTED_AVERAGE",
    remedialRule: "CAP_AT_KKTP",
    defaultKktp: preset.defaultKktp,
    roundingDecimals: 0,
    predicateRanges: preset.predicateRanges ?? null,
  };
}

export function parseDateKeyToUtc(dateKey: string): Date {
  const [y, m, d] = dateKey.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}
