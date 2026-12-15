import { isPaudLevel } from "@/config/education-levels";
import {
  allocateTrackSeats,
  PERMENDIKDASMEN_3_2025_QUOTAS,
  type SpmdEducationLevel,
} from "@/features/admissions/selection-engine";
import type {
  AiConsistencyIssue,
  AiConsistencyReport,
} from "@/features/admissions/types/admission.types";
import type {
  AdmissionTrackType,
  DocStatus,
  EducationLevel,
} from "@/generated/prisma/client";

export {
  DEFAULT_REQUIRED_DOCS,
  getApplicationStatusLabel,
  getPeriodStatusLabel,
  getTrackTypeLabel,
  maskNikDisplay,
} from "@/features/admissions/utils/admission-labels";

export interface TrackSeedSpec {
  type: AdmissionTrackType;
  name: string;
  quotaPercent: number;
  quotaCount: number;
}

export function buildDefaultTracksForLevel(
  level: EducationLevel,
  capacity: number
): TrackSeedSpec[] {
  const safeCap = Math.max(1, Math.trunc(capacity));
  if (isPaudLevel(level)) {
    const domicileCount = Math.floor(safeCap * 0.3);
    const regularCount = safeCap - domicileCount;
    return [
      { type: "REGULAR", name: "Jalur Reguler PAUD/TK", quotaPercent: 70, quotaCount: regularCount },
      { type: "DOMICILE", name: "Jalur Domisili Sekitar", quotaPercent: 30, quotaCount: domicileCount },
    ];
  }

  const spmbLevel: SpmdEducationLevel =
    level === "MI" ||
    level === "SMP" ||
    level === "MTS" ||
    level === "SMA" ||
    level === "MA"
      ? level
      : "SD";

  const quota = PERMENDIKDASMEN_3_2025_QUOTAS[spmbLevel];
  const seats = allocateTrackSeats(safeCap, quota);
  const tracks: TrackSeedSpec[] = [
    { type: "DOMICILE", name: "Jalur Domisili", quotaPercent: quota.domicilePercent, quotaCount: seats.domicile },
    { type: "AFFIRMATION", name: "Jalur Afirmasi", quotaPercent: quota.affirmationPercent, quotaCount: seats.affirmation },
    { type: "TRANSFER_DUTY", name: "Jalur Mutasi Orang Tua", quotaPercent: quota.transferDutyPercent, quotaCount: seats.transferDuty },
  ];
  if (quota.achievementPercent > 0) {
    tracks.push({
      type: "ACHIEVEMENT",
      name: "Jalur Prestasi",
      quotaPercent: quota.achievementPercent,
      quotaCount: seats.achievement,
    });
  }
  return tracks;
}

export function calculateAgeOnJulyFirst(
  birthDate: Date,
  referenceYear: number
): { years: number; months: number; label: string } {
  const ref = new Date(Date.UTC(referenceYear, 6, 1));
  let years = ref.getUTCFullYear() - birthDate.getUTCFullYear();
  let months = ref.getUTCMonth() - birthDate.getUTCMonth();
  if (ref.getUTCDate() < birthDate.getUTCDate()) {
    months -= 1;
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  const safeYears = Math.max(0, years);
  const safeMonths = Math.max(0, months);
  return {
    years: safeYears,
    months: safeMonths,
    label: `${safeYears} thn ${safeMonths} bln`,
  };
}

export function evaluateAgeEligibility(
  level: EducationLevel,
  birthDate: Date,
  referenceYear: number
): { eligible: boolean; message: string } {
  const age = calculateAgeOnJulyFirst(birthDate, referenceYear);

  if (isPaudLevel(level)) {
    const ok = age.years >= 3 && age.years <= 7;
    return {
      eligible: ok,
      message: ok
        ? `Usia per 1 Juli ${referenceYear}: ${age.label} (sesuai rentang PAUD/TK).`
        : `Usia per 1 Juli ${referenceYear}: ${age.label} (perlu tinjauan khusus rentang PAUD/TK 3–7 thn).`,
    };
  }
  if (level === "SD" || level === "MI") {
    const totalMonths = age.years * 12 + age.months;
    const ok = totalMonths >= 72;
    return {
      eligible: ok,
      message: ok
        ? `Usia per 1 Juli ${referenceYear}: ${age.label} (memenuhi syarat minimal 6 thn).`
        : `Usia per 1 Juli ${referenceYear}: ${age.label} (di bawah minimal 6 thn, butuh rekomendasi psikolog bila < 6 thn).`,
    };
  }
  const maxYears = level === "SMP" || level === "MTS" ? 15 : 21;
  const ok = age.years <= maxYears;
  return {
    eligible: ok,
    message: ok
      ? `Usia per 1 Juli ${referenceYear}: ${age.label} (batas maksimal ${maxYears} thn).`
      : `Usia per 1 Juli ${referenceYear}: ${age.label} (melebihi batas ${maxYears} thn).`,
  };
}

export function generateRegistrationNumber(
  year: number,
  uniqueHex: string
): string {
  const clean = uniqueHex.replace(/[^a-zA-Z0-9]/g, "").toUpperCase().slice(0, 6);
  return `SPMB-${year}-${clean.padEnd(6, "0")}`;
}

export interface RankableApplicant {
  id: string;
  distanceMeters: number | null;
  birthDateMs: number;
  achievementScore: number | null;
  submittedAtMs: number;
}

export interface RankedApplicantResult {
  id: string;
  rank: number;
  score: number;
  accepted: boolean;
}

export function rankTrackApplicants(
  trackType: AdmissionTrackType,
  quotaSeats: number,
  candidates: RankableApplicant[]
): RankedApplicantResult[] {
  const sorted = [...candidates].sort((a, b) => {
    if (trackType === "DOMICILE") {
      const distA = a.distanceMeters ?? Number.MAX_SAFE_INTEGER;
      const distB = b.distanceMeters ?? Number.MAX_SAFE_INTEGER;
      if (distA !== distB) return distA - distB;
    } else if (trackType === "ACHIEVEMENT") {
      const scoreA = a.achievementScore ?? 0;
      const scoreB = b.achievementScore ?? 0;
      if (scoreA !== scoreB) return scoreB - scoreA;
    }
    if (a.birthDateMs !== b.birthDateMs) return a.birthDateMs - b.birthDateMs;
    return a.submittedAtMs - b.submittedAtMs;
  });

  return sorted.map((item, idx) => {
    const rank = idx + 1;
    let computedScore = 100 - idx;
    if (trackType === "ACHIEVEMENT" && item.achievementScore !== null) {
      computedScore = item.achievementScore;
    } else if (trackType === "DOMICILE" && item.distanceMeters !== null) {
      computedScore = Math.max(0, 10000 - item.distanceMeters);
    }
    return {
      id: item.id,
      rank,
      score: computedScore,
      accepted: rank <= Math.max(0, quotaSeats),
    };
  });
}

export function buildDeterministicConsistencyReport(args: {
  level: EducationLevel;
  birthDate: Date;
  referenceYear: number;
  requiredDocTypes: string[];
  uploadedDocuments: { type: string; status: DocStatus }[];
  duplicateMatchesCount: number;
  guardianPhone: string;
}): AiConsistencyReport {
  const issues: AiConsistencyIssue[] = [];
  const ageEval = evaluateAgeEligibility(args.level, args.birthDate, args.referenceYear);
  if (!ageEval.eligible) {
    issues.push({
      severity: "HIGH",
      title: "Usia di luar ambang standar",
      detail: ageEval.message,
    });
  }

  const uploadedTypes = new Set(args.uploadedDocuments.map((d) => d.type));
  const missingDocs = args.requiredDocTypes.filter((t) => !uploadedTypes.has(t));
  if (missingDocs.length > 0) {
    issues.push({
      severity: "HIGH",
      title: "Berkas wajib belum lengkap",
      detail: `Berkas belum diunggah: ${missingDocs.join(", ")}.`,
    });
  }

  const invalidDocs = args.uploadedDocuments.filter((d) => d.status === "INVALID").length;
  if (invalidDocs > 0) {
    issues.push({
      severity: "WARNING",
      title: "Ada berkas ditandai tidak valid",
      detail: `${invalidDocs} berkas perlu diunggah ulang oleh orang tua.`,
    });
  }

  if (args.duplicateMatchesCount > 0) {
    issues.push({
      severity: "HIGH",
      title: "Potensi pendaftar ganda",
      detail: `Ditemukan ${args.duplicateMatchesCount} pendaftaran lain dengan kemiripan nama dan tanggal lahir pada periode ini.`,
    });
  }

  if (!/^08\d{7,12}$/.test(args.guardianPhone.replace(/[\s-]/g, ""))) {
    issues.push({
      severity: "WARNING",
      title: "Format nomor HP wali perlu dicek",
      detail: "Nomor HP sebaiknya memakai format lokal Indonesia (08xxxxxxxxxx).",
    });
  }

  const hasHigh = issues.some((i) => i.severity === "HIGH");
  const hasWarn = issues.some((i) => i.severity === "WARNING");
  let overallRisk: "LOW" | "MEDIUM" | "HIGH" = "LOW";
  if (hasHigh) overallRisk = "HIGH";
  else if (hasWarn) overallRisk = "MEDIUM";

  let recommendation = "Data dan kelengkapan dasar konsisten. Siap diverifikasi visual.";
  if (overallRisk === "HIGH") {
    recommendation = "Periksa kecocokan usia/dokumen wajib/duplikasi sebelum meloloskan verifikasi.";
  } else if (overallRisk === "MEDIUM") {
    recommendation = "Ada catatan ringan yang perlu dikonfirmasi saat pemeriksaan berkas.";
  }

  return {
    overallRisk,
    ageSummary: ageEval.message,
    documentsSummary: `${args.uploadedDocuments.length} berkas terunggah (${invalidDocs} perlu revisi).`,
    duplicateCount: args.duplicateMatchesCount,
    recommendation,
    aiSummary: null,
    issues,
    usedAi: false,
  };
}
