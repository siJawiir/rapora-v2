"use client";

import type { LucideIcon } from "lucide-react";
import type * as React from "react";
import { cn } from "@/lib/utils";

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  icon?: LucideIcon;
  count?: number;
  title?: string;
}

interface SegmentedControlProps<T extends string> {
  options: readonly SegmentedOption<T>[];
  value: T;
  onValueChange: (value: T) => void;
  variant?: "primary" | "card";
  size?: "sm" | "md";
  fullWidth?: boolean;
  ariaLabel?: string;
  className?: string;
}

const CONTAINER_VARIANTS = {
  card: "border border-border/70 bg-muted/70",
  primary: "border border-border bg-card shadow-2xs",
};

const ACTIVE_VARIANTS = {
  card: "bg-card text-foreground shadow-xs",
  primary: "bg-primary-solid text-white shadow-2xs",
};

/** Accessible oval capsule segmented control with optional icons and tabular counters. */
export function SegmentedControl<T extends string>({
  options,
  value,
  onValueChange,
  variant = "card",
  size = "md",
  fullWidth = false,
  ariaLabel,
  className,
}: SegmentedControlProps<T>): React.JSX.Element {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      style={
        fullWidth
          ? {
              gridTemplateColumns: `repeat(${Math.max(options.length, 1)}, minmax(0, 1fr))`,
            }
          : undefined
      }
      className={cn(
        "gap-0.5 rounded-full p-1",
        fullWidth ? "grid w-full" : "inline-flex items-center",
        size === "sm" ? "h-9" : "h-10",
        CONTAINER_VARIANTS[variant],
        className
      )}
    >
      {options.map((option) => {
        const isActive = option.value === value;
        const Icon = option.icon;
        return (
          <button
            key={option.value}
            type="button"
            title={option.title}
            aria-pressed={isActive}
            onClick={() => {
              onValueChange(option.value);
            }}
            className={cn(
              "inline-flex h-full cursor-pointer items-center justify-center gap-1.5 rounded-full font-semibold whitespace-nowrap transition-all outline-none focus-visible:ring-3 focus-visible:ring-primary/20",
              size === "sm" ? "px-3 text-[13px]" : "px-3.5 text-sm",
              isActive
                ? ACTIVE_VARIANTS[variant]
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {Icon ? (
              <Icon
                className={cn(
                  "shrink-0",
                  size === "sm" ? "size-3.5" : "size-4"
                )}
              />
            ) : null}
            <span className="truncate">{option.label}</span>
            {option.count !== undefined ? (
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[10px] leading-none font-bold tabular-nums",
                  isActive
                    ? "bg-background/20 text-current"
                    : "bg-card text-muted-foreground"
                )}
              >
                {option.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
