"use client";

import { CheckCircle2, Circle, Sparkles } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { DatePicker } from "@/components/ui/date-picker";
import { toggleHabitLogAction } from "@/features/portal/actions/portal-activity.actions";
import type { PortalHabitsData } from "@/features/portal/types/portal.types";
import {
  SEVEN_HABITS_CATALOG,
  type HabitCode,
} from "@/features/portal/utils/habit-helpers";
import { cn } from "@/lib/utils";

interface PortalHabitsViewProps {
  studentId: string;
  data: PortalHabitsData;
}

export function PortalHabitsView({
  studentId,
  data,
}: PortalHabitsViewProps): React.JSX.Element {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const doneSet = new Set(data.doneCodesToday);

  function handleToggle(code: HabitCode, nextDone: boolean): void {
    startTransition(async () => {
      const res = await toggleHabitLogAction({
        studentId,
        date: data.dateKey,
        habit: code,
        done: nextDone,
      });
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <Sparkles className="size-4 text-primary" />
          <span className="text-sm font-medium text-foreground">
            Hari Ini: {doneSet.size}/7 kebiasaan
          </span>
          <Badge variant="default">
            7 Hari: {data.weeklyCompletedChecks}/{data.weeklyPossibleChecks} ({data.weeklyPercent}%)
          </Badge>
        </div>

        <div className="w-44">
          <DatePicker
            value={data.dateKey}
            clearable={false}
            size="sm"
            onChange={(nextDate) => {
              if (!nextDate) return;
              router.push(`${pathname}?studentId=${studentId}&date=${nextDate}`);
            }}
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {SEVEN_HABITS_CATALOG.map((habit) => {
          const isDone = doneSet.has(habit.code);
          return (
            <button
              key={habit.code}
              type="button"
              disabled={isPending}
              onClick={() => { handleToggle(habit.code, !isDone); }}
              className="text-left"
            >
              <Card
                className={cn(
                  "h-full transition-colors",
                  isDone ? "border-emerald-500/50 bg-emerald-500/5" : "hover:border-primary/40"
                )}
              >
                <CardContent className="flex items-start justify-between gap-3 p-4">
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-foreground">{habit.label}</p>
                    <p className="text-xs text-muted-foreground">{habit.description}</p>
                  </div>
                  {isDone ? (
                    <CheckCircle2 className="size-5 shrink-0 text-emerald-600" />
                  ) : (
                    <Circle className="size-5 shrink-0 text-muted-foreground" />
                  )}
                </CardContent>
              </Card>
            </button>
          );
        })}
      </div>
    </div>
  );
}
