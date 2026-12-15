import type {
  BatchStatus,
  DecisionStatus,
  GraduationResult,
  PromotionResult,
} from "@/generated/prisma/client";
import type { GradeLevelOption } from "@/features/graduation/types/graduation.types";

export interface PromotionCandidateInput {
  isEarlyChildhood: boolean;
  attendancePercent: number | null;
  averageScore: number | null;
  belowKktpCount: number;
  predicates: string[];
  minAttendancePercent: number;
  maxBelowKktp: number;
}

export interface PromotionEvaluation {
  proposed: PromotionResult;
  needsDiscussion: boolean;
  reasons: string[];
}

export function evaluatePromotionCandidate(
  input: PromotionCandidateInput
): PromotionEvaluation {
  const reasons: string[] = [];

  if (
    input.attendancePercent !== null &&
    input.attendancePercent < input.minAttendancePercent
  ) {
    reasons.push(
      `Kehadiran ${Math.round(input.attendancePercent)}% di bawah ambang ${input.minAttendancePercent}%`
    );
  }

  if (input.isEarlyChildhood) {
    const validPredicates = input.predicates.filter(Boolean);
    const bbCount = validPredicates.filter((p) => p === "BB").length;
    if (validPredicates.length > 0 && bbCount > validPredicates.length / 2) {
      reasons.push("Mayoritas elemen masih berada pada tahap Belum Berkembang (BB)");
    }
    return {
      proposed: "PROMOTED",
      needsDiscussion: reasons.length > 0,
      reasons,
    };
  }

  if (input.belowKktpCount > input.maxBelowKktp) {
    reasons.push(
      `${input.belowKktpCount} mata pelajaran masih di bawah KKTP (batas ${input.maxBelowKktp})`
    );
  }

  // Sesuai Permendikbudristek 21/2022: tinggal kelas adalah opsi terakhir rapat dewan guru.
  return {
    proposed: "PROMOTED",
    needsDiscussion: reasons.length > 0,
    reasons,
  };
}

export function suggestNextGradeLevel(
  currentOrder: number,
  gradeLevels: readonly GradeLevelOption[]
): GradeLevelOption | null {
  const sorted = [...gradeLevels].sort((a, b) => a.order - b.order);
  return sorted.find((g) => g.order > currentOrder) ?? null;
}

export function buildDocumentCode(
  prefix: "STTB" | "SKL" | "MUT",
  year: number,
  idSeed: string
): string {
  const token = idSeed.replace(/[^a-zA-Z0-9]/g, "").slice(0, 6).toUpperCase();
  return `${prefix}-${year}-${token || "000001"}`;
}

export type StatusBadgeVariant =
  | "default"
  | "secondary"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "outline";

export const PROMOTION_RESULT_META: Record<
  PromotionResult,
  { label: string; variant: StatusBadgeVariant }
> = {
  PROMOTED: { label: "Naik Kelas", variant: "success" },
  RETAINED: { label: "Tinggal Kelas", variant: "danger" },
  GRADUATED: { label: "Lulus", variant: "info" },
  NOT_GRADUATED: { label: "Belum Lulus", variant: "danger" },
  TRANSFERRED: { label: "Pindah Sekolah", variant: "secondary" },
};

export const DECISION_STATUS_META: Record<
  DecisionStatus,
  { label: string; variant: StatusBadgeVariant }
> = {
  PROPOSED: { label: "Usulan Sistem", variant: "outline" },
  REVIEWED: { label: "Ditinjau Wali", variant: "warning" },
  FINALIZED: { label: "Final Rapat", variant: "success" },
};

export const GRADUATION_RESULT_META: Record<
  GraduationResult,
  { label: string; variant: StatusBadgeVariant }
> = {
  GRADUATED: { label: "Lulus", variant: "success" },
  NOT_GRADUATED: { label: "Tidak Lulus", variant: "danger" },
  DEFERRED: { label: "Ditunda", variant: "warning" },
};

export const BATCH_STATUS_META: Record<
  BatchStatus,
  { label: string; variant: StatusBadgeVariant }
> = {
  DRAFT: { label: "Draf", variant: "outline" },
  FINALIZED: { label: "Final Rapat", variant: "info" },
  ANNOUNCED: { label: "Diumumkan", variant: "success" },
  CLOSED: { label: "Ditutup", variant: "secondary" },
};
