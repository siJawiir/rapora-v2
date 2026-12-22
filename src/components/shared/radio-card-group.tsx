"use client";

import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface RadioCardOption<T extends string> {
  value: T;
  title: string;
  description?: string;
  icon?: LucideIcon;
  badge?: string;
}

interface RadioCardGroupProps<T extends string> {
  options: readonly RadioCardOption<T>[];
  value: T;
  onValueChange: (value: T) => void;
  columns?: 2 | 3;
  className?: string;
}

/** Accessible rounded card selector for school levels, curricula, or binary choices. */
export function RadioCardGroup<T extends string>({
  options,
  value,
  onValueChange,
  columns = 2,
  className,
}: RadioCardGroupProps<T>): React.JSX.Element {
  return (
    <div
      role="radiogroup"
      className={cn(
        "grid gap-2.5",
        columns === 3 ? "grid-cols-1 sm:grid-cols-3" : "grid-cols-1 sm:grid-cols-2",
        className
      )}
    >
      {options.map((opt) => {
        const selected = opt.value === value;
        const Icon = opt.icon;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => {
              onValueChange(opt.value);
            }}
            className={cn(
              "flex w-full cursor-pointer items-start gap-3 rounded-3xl border px-4 py-3.5 text-left transition-all outline-none focus-visible:ring-3 focus-visible:ring-primary/20",
              selected
                ? "border-primary bg-primary/8 shadow-xs"
                : "border-border bg-card hover:border-primary/40 hover:bg-muted/40"
            )}
          >
            {Icon ? (
              <span
                className={cn(
                  "flex size-9 shrink-0 items-center justify-center rounded-full",
                  selected
                    ? "bg-primary-solid text-white"
                    : "bg-muted text-muted-foreground"
                )}
              >
                <Icon className="size-4" />
              </span>
            ) : null}
            <span className="min-w-0 flex-1">
              <span className="flex items-center justify-between gap-2">
                <span className="truncate text-sm font-semibold text-foreground">
                  {opt.title}
                </span>
                {opt.badge ? (
                  <span className="shrink-0 rounded-full bg-primary/12 px-2 py-0.5 text-[10px] font-bold text-primary">
                    {opt.badge}
                  </span>
                ) : null}
              </span>
              {opt.description ? (
                <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">
                  {opt.description}
                </span>
              ) : null}
            </span>
          </button>
        );
      })}
    </div>
  );
}
