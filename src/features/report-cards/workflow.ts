export type ReportCardWorkflowStatus =
  | "DRAFT"
  | "IN_REVIEW"
  | "REVISION_REQUESTED"
  | "SUBMITTED"
  | "APPROVED"
  | "PUBLISHED";

const ALLOWED_TRANSITIONS: Record<
  ReportCardWorkflowStatus,
  readonly ReportCardWorkflowStatus[]
> = {
  DRAFT: ["IN_REVIEW"],
  IN_REVIEW: ["REVISION_REQUESTED", "SUBMITTED"],
  REVISION_REQUESTED: ["IN_REVIEW"],
  SUBMITTED: ["IN_REVIEW", "APPROVED"],
  APPROVED: ["PUBLISHED", "IN_REVIEW"],
  PUBLISHED: ["IN_REVIEW"], // membuka revisi resmi -> wajib alasan & version + 1
};

export function canTransitionReportCard(
  from: ReportCardWorkflowStatus,
  to: ReportCardWorkflowStatus
): boolean {
  return ALLOWED_TRANSITIONS[from].includes(to);
}

export function assertReportCardTransition(
  from: ReportCardWorkflowStatus,
  to: ReportCardWorkflowStatus,
  note?: string | null
): { incrementsVersion: boolean } {
  if (!canTransitionReportCard(from, to)) {
    throw new Error(`Transisi status rapor dari ${from} ke ${to} tidak diizinkan.`);
  }
  if (from === "PUBLISHED" && to === "IN_REVIEW") {
    if (!note || note.trim().length < 5) {
      throw new Error(
        "Membuka kembali rapor yang sudah terbit wajib menyertakan alasan revisi."
      );
    }
    return { incrementsVersion: true };
  }
  return { incrementsVersion: false };
}
