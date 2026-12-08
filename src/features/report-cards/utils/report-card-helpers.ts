import { randomBytes } from "node:crypto";
import type { ReportCardItem } from "@/features/report-cards/types/report-card.types";
import type { ReportCardWorkflowStatus } from "@/features/report-cards/workflow";

export const REPORT_CARD_STATUS_META: Record<
  ReportCardWorkflowStatus,
  { label: string; variant: "default" | "warning" | "danger" | "success" }
> = {
  DRAFT: { label: "Draf", variant: "default" },
  IN_REVIEW: { label: "Proses Wali Kelas", variant: "default" },
  REVISION_REQUESTED: { label: "Perlu Revisi", variant: "danger" },
  SUBMITTED: { label: "Menunggu Kepsek", variant: "warning" },
  APPROVED: { label: "Disetujui", variant: "success" },
  PUBLISHED: { label: "Terbit", variant: "success" },
};

export const SUBMISSION_STATUS_META: Record<
  "NOT_STARTED" | "IN_PROGRESS" | "SUBMITTED" | "REVISION_REQUESTED" | "LOCKED",
  { label: string; variant: "default" | "warning" | "danger" | "success" }
> = {
  NOT_STARTED: { label: "Belum Mulai", variant: "default" },
  IN_PROGRESS: { label: "Dalam Pengisian", variant: "warning" },
  SUBMITTED: { label: "Dikirim", variant: "success" },
  REVISION_REQUESTED: { label: "Revisi", variant: "danger" },
  LOCKED: { label: "Terkunci", variant: "success" },
};

export function generateVerificationCode(): string {
  return `RPR-${randomBytes(5).toString("hex").toUpperCase()}`;
}

export function maskStudentNameForPublic(fullName: string): string {
  const parts = fullName
    .trim()
    .split(/\s+/)
    .filter((p) => p.length > 0);
  if (parts.length === 0) return "***";
  return parts.map((part) => `${part.charAt(0).toUpperCase()}***`).join(" ");
}

const RATING_TEXT: Partial<Record<string, string>> = {
  BSB: "berkembang sangat baik",
  BSH: "berkembang sesuai harapan",
  MB: "mulai berkembang",
  BB: "mulai menunjukkan kesadaran awal",
};

export function buildCocurricularSummaryText(
  studentCallName: string,
  ratings: readonly { dimensionName: string; rating: string }[]
): string {
  const valid = ratings.filter((r) => Boolean(r.rating.trim()));
  if (valid.length === 0) return "";

  const priorityOrder = ["BSB", "BSH", "MB", "BB"];
  const sorted = [...valid].sort((a, b) => {
    const ia = priorityOrder.indexOf(a.rating);
    const ib = priorityOrder.indexOf(b.rating);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });

  const best = sorted.slice(0, 2);
  const dimLabels = best.map((b) => b.dimensionName).join(" dan ");
  const firstItem = best.at(0);
  const phrase =
    (firstItem ? RATING_TEXT[firstItem.rating] : undefined) ??
    "menunjukkan perkembangan positif";

  return `${studentCallName} ${phrase} dalam dimensi ${dimLabels} pada kegiatan kokurikuler semester ini.`;
}

export function computeStudentAverage(
  subjects: readonly {
    finalScore: number | null;
    knowledgeScore: number | null;
    skillScore: number | null;
  }[]
): number | null {
  const vals: number[] = [];
  for (const s of subjects) {
    if (s.finalScore !== null) {
      vals.push(s.finalScore);
    } else if (s.knowledgeScore !== null && s.skillScore !== null) {
      vals.push(Math.round((s.knowledgeScore + s.skillScore) / 2));
    } else if (s.knowledgeScore !== null) {
      vals.push(s.knowledgeScore);
    }
  }
  if (vals.length === 0) return null;
  const sum = vals.reduce((a, b) => a + b, 0);
  return Math.round((sum / vals.length) * 10) / 10;
}

function escapeCsvCell(value: string | number | null | undefined): string {
  const text = value === null || value === undefined ? "" : String(value);
  if (text.includes(",") || text.includes('"') || text.includes("\n")) {
    return `"${text.replaceAll('"', '""')}"`;
  }
  return text;
}

export function buildLedgerCsv(
  className: string,
  periodName: string,
  subjectCols: readonly { id: string; code: string; name: string }[],
  cards: readonly ReportCardItem[]
): string {
  const header = [
    "No",
    "NIS",
    "Nama Siswa",
    "Rombel",
    "Periode",
    ...subjectCols.map((s) => `${s.code} - ${s.name}`),
    "Rata-rata",
    "Sakit",
    "Izin",
    "Alpa",
    "Status Rapor",
  ];

  const lines = [header.map(escapeCsvCell).join(",")];
  cards.forEach((card, idx) => {
    const bySubject = new Map(card.subjects.map((s) => [s.subjectId, s]));
    const scores = subjectCols.map((col) => {
      const sub = bySubject.get(col.id);
      if (!sub) return "";
      if (sub.finalScore !== null) return sub.finalScore;
      if (sub.knowledgeScore !== null || sub.skillScore !== null) {
        return `${sub.knowledgeScore ?? "-"}/${sub.skillScore ?? "-"}`;
      }
      return "";
    });
    const avg = computeStudentAverage(card.subjects);
    const row = [
      card.rollNumber ?? idx + 1,
      card.nis ?? "",
      card.fullName,
      className,
      periodName,
      ...scores,
      avg ?? "",
      card.sickDays ?? 0,
      card.permitDays ?? 0,
      card.absentDays ?? 0,
      REPORT_CARD_STATUS_META[card.status].label,
    ];
    lines.push(row.map(escapeCsvCell).join(","));
  });

  return `\uFEFF${lines.join("\r\n")}`;
}
