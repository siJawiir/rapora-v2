"use client";

import { Check, ExternalLink } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { submitSubjectGradingAction } from "@/features/report-cards/actions/report-period.actions";
import type { MyTeachingSubmissionItem } from "@/features/report-cards/types/report-card.types";
import { SUBMISSION_STATUS_META } from "@/features/report-cards/utils/report-card-helpers";
import { cn } from "@/lib/utils";

interface MySubjectSubmissionsCardProps {
  reportPeriodId: string;
  items: MyTeachingSubmissionItem[];
  isHomeroomTeacher: boolean;
}

export function MySubjectSubmissionsCard({
  reportPeriodId,
  items,
  isHomeroomTeacher,
}: MySubjectSubmissionsCardProps): React.JSX.Element | null {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  if (items.length === 0) return null;

  function handleMarkSubmitted(taId: string): void {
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

  const title = isHomeroomTeacher
    ? "Penyerahan Nilai Mapel Saya di Kelas Lain"
    : "Penyerahan Nilai Mapel Anda";
  const subtitle = isHomeroomTeacher
    ? "Tandai nilai mapel Anda selesai agar wali kelas terkait dapat menyusun rapornya."
    : "Penyusunan rapor siswa dikelola oleh wali kelas masing-masing rombel. Tandai nilai mapel Anda selesai di sini.";

  return (
    <Card className="space-y-3 p-4">
      <div>
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
        <p className="text-xs text-muted-foreground">{subtitle}</p>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        {items.map((item) => {
          const isDone = item.submissionStatus === "SUBMITTED";
          const meta = SUBMISSION_STATUS_META[item.submissionStatus];

          return (
            <div
              key={item.teachingAssignmentId}
              className="flex items-center justify-between gap-2 rounded-lg border border-border/70 bg-muted/20 px-3 py-2.5"
            >
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-foreground">
                  {item.subjectName} · {item.classGroupName}
                </p>
                <p className="truncate text-[11px] text-muted-foreground">
                  {item.assessmentCount} penilaian ·{" "}
                  <span className={cn(isDone ? "font-medium text-emerald-600 dark:text-emerald-400" : "")}>
                    {meta.label}
                  </span>
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                {item.assessmentCount === 0 ? (
                  <Button
                    size="xs"
                    variant="outline"
                    render={<Link href={`/app/assessments?assignmentId=${item.teachingAssignmentId}`} />}
                  >
                    <span>Isi Nilai</span>
                    <ExternalLink className="size-3" />
                  </Button>
                ) : null}

                {!isDone ? (
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    disabled={isPending}
                    onClick={() => { handleMarkSubmitted(item.teachingAssignmentId); }}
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
    </Card>
  );
}
