import type { LucideIcon } from "lucide-react";
import type * as React from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type KpiMetricTone =
  | "default"
  | "primary"
  | "emerald"
  | "amber"
  | "rose"
  | "blue";

export interface KpiMetricCardProps {
  label: string;
  value: string | number;
  titleValue?: string;
  subtext?: string;
  icon?: LucideIcon;
  tone?: KpiMetricTone;
  compact?: boolean;
  className?: string;
}

const TONE_CLASSES: Record<KpiMetricTone, string> = {
  default: "bg-muted text-muted-foreground",
  primary: "bg-primary/12 text-primary",
  emerald: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
  amber: "bg-amber-500/12 text-amber-600 dark:text-amber-400",
  rose: "bg-rose-500/12 text-rose-600 dark:text-rose-400",
  blue: "bg-blue-500/12 text-blue-600 dark:text-blue-400",
};

const VALUE_ACCENT_CLASSES: Record<KpiMetricTone, string> = {
  default: "text-foreground",
  primary: "text-foreground",
  emerald: "text-emerald-700 dark:text-emerald-300",
  amber: "text-amber-700 dark:text-amber-300",
  rose: "text-rose-700 dark:text-rose-300",
  blue: "text-foreground",
};

/** Compact rounded KPI summary card with soft capsule icon badge and tabular value. */
export function KpiMetricCard({
  label,
  value,
  titleValue,
  subtext,
  icon: Icon,
  tone = "default",
  compact = false,
  className,
}: KpiMetricCardProps): React.JSX.Element {
  return (
    <Card
      padding="none"
      className={cn(
        "flex h-full flex-col justify-between gap-2",
        compact ? "p-3.5" : "p-4 sm:p-5",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-xs font-semibold text-muted-foreground">
          {label}
        </span>
        {Icon ? (
          <span
            className={cn(
              "flex shrink-0 items-center justify-center rounded-full",
              compact ? "size-7" : "size-8",
              TONE_CLASSES[tone]
            )}
          >
            <Icon className={compact ? "size-3.5" : "size-4"} />
          </span>
        ) : null}
      </div>

      <div className="min-w-0">
        <p
          title={titleValue}
          className={cn(
            "truncate font-bold tracking-tight tabular-nums leading-tight",
            compact ? "text-lg sm:text-xl" : "text-xl sm:text-2xl",
            VALUE_ACCENT_CLASSES[tone]
          )}
        >
          {value}
        </p>
        {subtext ? (
          <p className="mt-1 truncate text-xs text-muted-foreground">
            {subtext}
          </p>
        ) : null}
      </div>
    </Card>
  );
}
