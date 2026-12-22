import type * as React from "react";
import { cn } from "@/lib/utils";

export type ProgressMeterTone =
  | "primary"
  | "emerald"
  | "amber"
  | "rose"
  | "auto";

interface ProgressMeterProps {
  value: number;
  label?: string;
  valueLabel?: string;
  tone?: ProgressMeterTone;
  size?: "xs" | "sm";
  className?: string;
}

const FILL_CLASSES: Record<Exclude<ProgressMeterTone, "auto">, string> = {
  primary: "bg-primary-solid",
  emerald: "bg-emerald-500",
  amber: "bg-amber-500",
  rose: "bg-rose-500",
};

function resolveFillClass(tone: ProgressMeterTone, clamped: number): string {
  if (tone !== "auto") return FILL_CLASSES[tone];
  if (clamped >= 70) return FILL_CLASSES.emerald;
  if (clamped >= 35) return FILL_CLASSES.primary;
  return FILL_CLASSES.amber;
}

/** Smooth full-radius progress capsule with optional top header labels and semantic tone. */
export function ProgressMeter({
  value,
  label,
  valueLabel,
  tone = "primary",
  size = "sm",
  className,
}: ProgressMeterProps): React.JSX.Element {
  const clamped = Math.max(0, Math.min(100, Number.isFinite(value) ? value : 0));
  const fillClass = resolveFillClass(tone, clamped);

  return (
    <div className={cn("space-y-1.5", className)}>
      {label || valueLabel ? (
        <div className="flex items-center justify-between gap-2 text-xs">
          {label ? (
            <span className="truncate font-medium text-muted-foreground">
              {label}
            </span>
          ) : (
            <span />
          )}
          {valueLabel ? (
            <span className="shrink-0 font-bold text-foreground tabular-nums">
              {valueLabel}
            </span>
          ) : null}
        </div>
      ) : null}
      <div
        role="progressbar"
        aria-valuenow={Math.round(clamped)}
        aria-valuemin={0}
        aria-valuemax={100}
        className={cn(
          "w-full overflow-hidden rounded-full bg-muted",
          size === "xs" ? "h-1.5" : "h-2.5"
        )}
      >
        <div
          className={cn(
            "h-full rounded-full transition-[width] duration-300",
            fillClass
          )}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
