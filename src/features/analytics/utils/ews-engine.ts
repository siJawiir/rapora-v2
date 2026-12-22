import type {
  AnalyticsAssistantReply,
  ClassReportProgressItem,
  SubjectDistributionItem,
  WeakObjectiveItem,
} from "@/features/analytics/types/analytics.types";
import type { InsightStatus, Severity } from "@/generated/prisma/client";

export interface StudentRiskInput {
  isEarlyChildhood: boolean;
  attendanceTotal: number;
  absentCount: number;
  sickOrPermitCount: number;
  totalAssessments: number;
  bbCount: number;
  belowKktpCount: number;
  behaviorAlertCount: number;
}

export interface StudentRiskEvaluation {
  riskScore: number;
  severity: Severity;
  title: string;
  explanation: string;
  factors: string[];
  recommendations: string[];
}

export function evaluateStudentRisk(input: StudentRiskInput): StudentRiskEvaluation {
  let score = 0;
  const factors: string[] = [];
  const recommendations: string[] = [];

  if (input.attendanceTotal > 0) {
    const presentCount = Math.max(
      0,
      input.attendanceTotal - input.absentCount - input.sickOrPermitCount
    );
    const rate = Math.round((presentCount / input.attendanceTotal) * 100);
    if (input.absentCount >= 3 || rate < 80) {
      score += 40;
      factors.push(`Kehadiran rendah (${rate}%, Alpa ${input.absentCount} hari).`);
      recommendations.push("Lakukan komunikasi hangat dengan orang tua untuk memantau kehadiran.");
    } else if (input.absentCount >= 1 || rate < 90) {
      score += 20;
      factors.push(`Perlu pemantauan kehadiran (${rate}%, Alpa ${input.absentCount} hari).`);
    }
  }

  if (input.totalAssessments > 0) {
    if (input.isEarlyChildhood) {
      const bbRatio = input.bbCount / input.totalAssessments;
      if (bbRatio >= 0.4 || input.bbCount >= 4) {
        score += 40;
        factors.push(`${input.bbCount} dari ${input.totalAssessments} asesmen berpredikat BB.`);
        recommendations.push("Berikan stimulasi bermain terarah pada indikator yang masih BB.");
      } else if (input.bbCount >= 2) {
        score += 20;
        factors.push(`Terdapat ${input.bbCount} asesmen BB yang perlu pendampingan.`);
      }
    } else if (input.belowKktpCount >= 3) {
      score += 40;
      factors.push(`${input.belowKktpCount} nilai asesmen di bawah KKTP.`);
      recommendations.push("Jadwalkan penguatan/remedial terstruktur pada tujuan pembelajaran terkait.");
    } else if (input.belowKktpCount >= 1) {
      score += 20;
      factors.push(`${input.belowKktpCount} nilai asesmen di bawah KKTP.`);
    }
  }

  if (input.behaviorAlertCount >= 2) {
    score += 25;
    factors.push(`${input.behaviorAlertCount} catatan perilaku memerlukan perhatian khusus.`);
    recommendations.push("Koordinasikan observasi sosial-emosional bersama guru BK/wali kelas.");
  } else if (input.behaviorAlertCount === 1) {
    score += 10;
    factors.push("Ada 1 catatan perilaku yang perlu ditindaklanjuti.");
  }

  const boundedScore = Math.min(100, score);
  let severity: Severity = "LOW";
  if (boundedScore >= 60) {
    severity = "HIGH";
  } else if (boundedScore >= 30) {
    severity = "MEDIUM";
  }

  if (recommendations.length === 0) {
    recommendations.push("Pertahankan observasi berkala dan apresiasi perkembangan siswa.");
  }

  let title = "Perkembangan Terjaga";
  if (severity === "HIGH") {
    title = "Prioritas Pendampingan Intensif";
  } else if (severity === "MEDIUM") {
    title = "Perlu Pemantauan Berkala";
  }

  const explanation =
    factors.length > 0
      ? `Faktor terdeteksi: ${factors.join(" ")}`
      : "Kehadiran dan capaian siswa berada dalam rentang baik.";

  return {
    riskScore: boundedScore,
    severity,
    title,
    explanation,
    factors,
    recommendations,
  };
}

export interface AnalyticsSummarySnapshot {
  isEarlyChildhood: boolean;
  averageAttendanceRate: number;
  openHighEws: number;
  openMediumEws: number;
  subjectDistribution: SubjectDistributionItem[];
  classReportProgress: ClassReportProgressItem[];
  weakObjectives: WeakObjectiveItem[];
}

export function buildFallbackAssistantReply(
  question: string,
  snapshot: AnalyticsSummarySnapshot
): AnalyticsAssistantReply {
  const highlights: string[] = [
    `Rata-rata kehadiran tercatat ${snapshot.averageAttendanceRate}%.`,
    `Terdapat ${snapshot.openHighEws} kasus EWS prioritas tinggi dan ${snapshot.openMediumEws} prioritas sedang yang masih terbuka.`,
  ];

  const topWeak = snapshot.weakObjectives.at(0);
  if (topWeak) {
    highlights.push(
      `TP paling butuh penguatan: ${topWeak.code} (${topWeak.subjectName}) dengan ${topWeak.strugglingRatePercent}% siswa perlu bimbingan.`
    );
  }

  const unPublishedClasses = snapshot.classReportProgress.filter(
    (c) => c.totalStudents > c.publishedCount
  );
  if (unPublishedClasses.length > 0) {
    highlights.push(
      `${unPublishedClasses.length} rombel masih memiliki rapor yang belum berstatus Terbit.`
    );
  }

  const nextActions: string[] = [
    "Buka tab Early Warning (EWS) untuk menindaklanjuti siswa prioritas tinggi.",
    "Lakukan pendampingan terfokus pada 5 TP dengan tingkat penguatan tertinggi.",
  ];

  return {
    answer: `Ringkasan otomatis untuk pertanyaan "${question}": Kehadiran sekolah saat ini ${snapshot.averageAttendanceRate}% dengan ${snapshot.openHighEws + snapshot.openMediumEws} catatan EWS aktif.`,
    highlights,
    nextActions,
    metricsUsed: ["attendanceTrend", "ewsInsights", "weakObjectives", "reportProgress"],
    usedAi: false,
  };
}

export function getSeverityLabel(severity: Severity): string {
  switch (severity) {
    case "HIGH":
      return "Risiko Tinggi";
    case "MEDIUM":
      return "Perlu Pantauan";
    default:
      return "Terjaga";
  }
}

export function getInsightStatusLabel(status: InsightStatus): string {
  switch (status) {
    case "OPEN":
      return "Belum Ditangani";
    case "ACKNOWLEDGED":
      return "Sedang Ditangani";
    case "RESOLVED":
      return "Selesai";
    case "DISMISSED":
      return "Diabaikan";
  }
}
