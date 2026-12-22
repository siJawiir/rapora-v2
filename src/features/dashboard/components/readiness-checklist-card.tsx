import { ArrowRight, CheckCircle2, Circle } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import type { ReadinessStep } from "@/features/dashboard/repositories/dashboard.repository";

interface ReadinessChecklistCardProps {
  checklist: ReadinessStep[];
  completedSteps: number;
  totalSteps: number;
}

export function ReadinessChecklistCard({
  checklist,
  completedSteps,
  totalSteps,
}: ReadinessChecklistCardProps): React.JSX.Element {
  const isReady = completedSteps === totalSteps;

  return (
    <div className="overflow-hidden rounded-[28px] border border-border bg-card shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
        <div className="space-y-0.5">
          <h2 className="text-base font-semibold tracking-tight text-foreground">
            Kesiapan Sekolah
          </h2>
          <p className="text-xs text-muted-foreground">
            Langkah konfigurasi awal sebelum penilaian dan penerbitan rapor.
          </p>
        </div>
        <Badge variant={isReady ? "success" : "warning"} className="tabular-nums">
          {completedSteps}/{totalSteps} Selesai
        </Badge>
      </div>

      <div className="divide-y divide-border">
        {checklist.map((step, index) => (
          <Link
            key={step.key}
            href={step.href}
            className="flex items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-muted/40"
          >
            <div className="flex min-w-0 items-center gap-3">
              {step.done ? (
                <CheckCircle2 className="size-4.5 shrink-0 text-emerald-600" />
              ) : (
                <Circle className="size-4.5 shrink-0 text-muted-foreground" />
              )}
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-foreground">
                  <span className="mr-1.5 text-muted-foreground tabular-nums">
                    {index + 1}.
                  </span>
                  {step.label}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {step.detail}
                </p>
              </div>
            </div>
            <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
          </Link>
        ))}
      </div>
    </div>
  );
}
