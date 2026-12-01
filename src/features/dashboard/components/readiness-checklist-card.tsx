import { ArrowRight, CheckCircle2, Circle } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
    <Card className="lg:col-span-2">
      <CardHeader className="flex flex-row items-center justify-between gap-3">
        <div className="space-y-1">
          <CardTitle className="text-base">Checklist Kesiapan Sekolah</CardTitle>
          <CardDescription>
            Ikuti langkah terpandu ini agar sekolah siap melakukan penilaian dan
            penerbitan rapor.
          </CardDescription>
        </div>
        <Badge variant={isReady ? "success" : "warning"}>
          {completedSteps} / {totalSteps} Selesai
        </Badge>
      </CardHeader>

      <CardContent className="space-y-2.5">
        {checklist.map((step, index) => (
          <Link
            key={step.key}
            href={step.href}
            className="flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-muted/25 px-3.5 py-2.5 transition-colors hover:bg-muted/60"
          >
            <div className="flex min-w-0 items-center gap-3">
              {step.done ? (
                <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
              ) : (
                <Circle className="size-4 shrink-0 text-muted-foreground" />
              )}
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">
                  {index + 1}. {step.label}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {step.detail}
                </p>
              </div>
            </div>
            <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}
