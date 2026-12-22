"use client";

import { CheckCircle2, Circle, Sparkles } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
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
  const [pendingOverrides, setPendingOverrides] = useState<Partial<Record<HabitCode, boolean>>>({});

  const serverDoneSet = new Set(data.doneCodesToday);
  const doneSet = new Set<HabitCode>();
  for (const habit of SEVEN_HABITS_CATALOG) {
    const override = pendingOverrides[habit.code];
    const effective = override ?? serverDoneSet.has(habit.code);
    if (effective) doneSet.add(habit.code);
  }

  const delta = doneSet.size - serverDoneSet.size;
  const displayWeeklyCompleted = Math.max(0, data.weeklyCompletedChecks + delta);
  const displayWeeklyPct =
    data.weeklyPossibleChecks > 0
      ? Math.min(100, Math.round((displayWeeklyCompleted / data.weeklyPossibleChecks) * 100))
      : 0;

  function clearOverride(code: HabitCode): void {
    setPendingOverrides((prev) =>
      Object.fromEntries(Object.entries(prev).filter(([key]) => key !== code))
    );
  }

  async function handleToggle(code: HabitCode, nextDone: boolean): Promise<void> {
    setPendingOverrides((prev) => ({ ...prev, [code]: nextDone }));
    const res = await toggleHabitLogAction({
      studentId,
      date: data.dateKey,
      habit: code,
      done: nextDone,
    });
    clearOverride(code);
    if (res.serverError) {
      toast.error(res.serverError);
      return;
    }
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <Card
        padding="none"
        className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex flex-wrap items-center gap-2">
          <Sparkles className="size-4 text-primary" />
          <span className="text-sm font-medium text-foreground tabular-nums">
            Hari Ini: {doneSet.size}/7 kebiasaan
          </span>
          <Badge variant="default" className="tabular-nums">
            7 Hari: {displayWeeklyCompleted}/{data.weeklyPossibleChecks} ({displayWeeklyPct}%)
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
      </Card>

      <div className="grid gap-3 sm:grid-cols-2">
        {SEVEN_HABITS_CATALOG.map((habit) => {
          const isDone = doneSet.has(habit.code);
          return (
            <button
              key={habit.code}
              type="button"
              aria-pressed={isDone}
              onClick={() => {
                void handleToggle(habit.code, !isDone);
              }}
              className="cursor-pointer text-left outline-none focus-visible:ring-3 focus-visible:ring-primary/20 rounded-[28px]"
            >
              <Card
                padding="none"
                className={cn(
                  "flex min-h-[76px] h-full flex-row items-center justify-between gap-3 p-4 transition-all active:scale-[0.99]",
                  isDone
                    ? "border-emerald-500/50 bg-emerald-500/8"
                    : "hover:border-primary/40"
                )}
              >
                <div className="min-w-0 space-y-1">
                  <p className="text-sm font-semibold text-foreground">{habit.label}</p>
                  <p className="text-xs text-muted-foreground">{habit.description}</p>
                </div>
                {isDone ? (
                  <CheckCircle2 className="size-6 shrink-0 text-emerald-600" />
                ) : (
                  <Circle className="size-6 shrink-0 text-muted-foreground" />
                )}
              </Card>
            </button>
          );
        })}
      </div>
    </div>
  );
}
