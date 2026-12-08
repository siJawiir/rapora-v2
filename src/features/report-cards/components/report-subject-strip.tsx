"use client";

import { Check, ExternalLink } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { submitSubjectGradingAction } from "@/features/report-cards/actions/report-period.actions";
import type { SubjectSubmissionItem } from "@/features/report-cards/types/report-card.types";
import { SUBMISSION_STATUS_META } from "@/features/report-cards/utils/report-card-helpers";
import { cn } from "@/lib/utils";

interface ReportSubjectStripProps {
  reportPeriodId: string;
  submissions: SubjectSubmissionItem[];
  canSubmitAll: boolean;
  myAssignmentIds: readonly string[];
}

export function ReportSubjectStrip({
  reportPeriodId,
  submissions,
  canSubmitAll,
  myAssignmentIds,
}: ReportSubjectStripProps): React.JSX.Element | null {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const mySet = new Set(myAssignmentIds);

  if (submissions.length === 0) return null;

  function handleSubmitSubject(taId: string): void {
    startTransition(async () => {
      const res = await submitSubjectGradingAction({
        reportPeriodId,
        teachingAssignmentId: taId,
        status: "SUBMITTED",
      });
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      toast.success("Nilai mata pelajaran ditandai selesai dikirim.");
      router.refresh();
    });
  }

  return (
    <div className="rounded-xl border border-border bg-card p-3.5">
      <p className="mb-2.5 text-xs font-semibold text-muted-foreground">
        Status Nilai Per Mata Pelajaran ({submissions.filter((s) => s.submissionStatus === "SUBMITTED").length}/{submissions.length} selesai)
      </p>
      <div className="grid gap-2 sm:grid-cols-2">
        {submissions.map((sub) => {
          const isDone = sub.submissionStatus === "SUBMITTED";
          const meta = SUBMISSION_STATUS_META[sub.submissionStatus];
          const canSubmit = canSubmitAll || mySet.has(sub.teachingAssignmentId);

          return (
            <div
              key={sub.teachingAssignmentId}
              className="flex items-center justify-between gap-2 rounded-lg border border-border/70 bg-muted/20 px-3 py-2.5"
            >
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-foreground">
                  {sub.subjectName}
                </p>
                <p className="truncate text-[11px] text-muted-foreground">
                  {sub.staffName} · {sub.assessmentCount} penilaian ·{" "}
                  <span className={cn(isDone ? "font-medium text-emerald-600 dark:text-emerald-400" : "")}>
                    {meta.label}
                  </span>
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                {sub.assessmentCount === 0 ? (
                  <Button
                    size="xs"
                    variant="outline"
                    render={<Link href={`/app/assessments?assignmentId=${sub.teachingAssignmentId}`} />}
                  >
                    <span>Isi Nilai</span>
                    <ExternalLink className="size-3" />
                  </Button>
                ) : null}

                {canSubmit && !isDone ? (
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    disabled={isPending}
                    onClick={() => { handleSubmitSubject(sub.teachingAssignmentId); }}
                  >
                    <Check className="size-3" />
                    <span>Tandai Selesai</span>
                  </Button>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
