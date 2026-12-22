"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface WizardStepItem {
  key: string;
  label: string;
  description?: string;
}

interface WizardStepperProps {
  steps: readonly WizardStepItem[];
  currentIndex: number;
  onStepClick?: (index: number) => void;
  className?: string;
}

/** Responsive capsule wizard stepper (compact progress bar on mobile, pill track on desktop). */
export function WizardStepper({
  steps,
  currentIndex,
  onStepClick,
  className,
}: WizardStepperProps): React.JSX.Element {
  const total = steps.length;
  const activeStep = steps.at(currentIndex);
  const progressPct =
    total > 0 ? Math.round(((currentIndex + 1) / total) * 100) : 0;

  return (
    <div className={cn("space-y-2", className)}>
      <div className="space-y-1.5 rounded-3xl border border-border bg-card p-3.5 sm:hidden">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-bold text-primary tabular-nums">
            Langkah {currentIndex + 1}/{total}
          </span>
          <span className="truncate font-semibold text-foreground">
            {activeStep?.label}
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary-solid transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <ol className="hidden items-center gap-2 rounded-full border border-border bg-card p-1.5 sm:flex">
        {steps.map((step, idx) => {
          const isCompleted = idx < currentIndex;
          const isCurrent = idx === currentIndex;
          const canJump = Boolean(onStepClick && idx < currentIndex);

          return (
            <li
              key={step.key}
              className="flex flex-1 items-center gap-2 last:flex-none"
            >
              <button
                type="button"
                disabled={!canJump}
                onClick={() => {
                  if (canJump && onStepClick) onStepClick(idx);
                }}
                className={cn(
                  "flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors",
                  canJump && "cursor-pointer hover:bg-muted",
                  !canJump && "cursor-default",
                  isCurrent && "bg-primary/10 text-primary",
                  isCompleted && "text-foreground",
                  !isCurrent && !isCompleted && "text-muted-foreground"
                )}
              >
                <span
                  className={cn(
                    "flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold tabular-nums",
                    isCompleted && "bg-primary-solid text-white",
                    isCurrent &&
                      "border-2 border-primary bg-card text-primary",
                    !isCompleted &&
                      !isCurrent &&
                      "border border-border bg-muted text-muted-foreground"
                  )}
                >
                  {isCompleted ? <Check className="size-3.5" /> : idx + 1}
                </span>
                <span className="whitespace-nowrap">{step.label}</span>
              </button>
              {idx < total - 1 ? (
                <span
                  className={cn(
                    "h-0.5 flex-1 rounded-full transition-colors",
                    idx < currentIndex ? "bg-primary-solid" : "bg-border"
                  )}
                />
              ) : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
