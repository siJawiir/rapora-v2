"use client";

import type { LucideIcon } from "lucide-react";
import type * as React from "react";
import { Scrollable } from "@/components/ui/scrollable";
import { cn } from "@/lib/utils";

export interface FilterChipOption<T extends string> {
  value: T;
  label: string;
  count?: number;
  icon?: LucideIcon;
}

interface FilterChipGroupProps<T extends string> {
  options: readonly FilterChipOption<T>[];
  value: T;
  onValueChange: (value: T) => void;
  ariaLabel?: string;
  size?: "sm" | "md";
  className?: string;
}

/** Horizontally scrollable full-radius filter chip row with optional tabular counters. */
export function FilterChipGroup<T extends string>({
  options,
  value,
  onValueChange,
  ariaLabel = "Filter",
  size = "sm",
  className,
}: FilterChipGroupProps<T>): React.JSX.Element {
  return (
    <Scrollable orientation="horizontal" className={cn("max-w-full", className)} scrollbarClassName="hidden">
      <div role="group" aria-label={ariaLabel} className="inline-flex items-center gap-1.5 py-0.5">
        {options.map((opt) => {
          const isActive = opt.value === value;
          const Icon = opt.icon;
          return (
            <button
              key={opt.value}
              type="button"
              aria-pressed={isActive}
              onClick={() => {
                onValueChange(opt.value);
              }}
              className={cn(
                "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border font-semibold whitespace-nowrap transition-all outline-none focus-visible:ring-3 focus-visible:ring-primary/20",
                size === "sm" ? "h-8 px-3.5 text-xs" : "h-9 px-4 text-xs sm:text-sm",
                isActive
                  ? "border-primary-solid bg-primary-solid text-white shadow-2xs"
                  : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              {Icon ? <Icon className="size-3.5 shrink-0" /> : null}
              <span>{opt.label}</span>
              {opt.count !== undefined ? (
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[10px] leading-none font-bold tabular-nums",
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  {opt.count}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </Scrollable>
  );
}
