"use client";

import type * as React from "react";
import { ProgressMeter } from "@/components/ui/progress-meter";
import { cn } from "@/lib/utils";

interface RailListItemProps {
  title: string;
  subtitle?: string;
  meta?: React.ReactNode;
  badge?: React.ReactNode;
  progress?: number;
  active?: boolean;
  onClick: () => void;
  className?: string;
}

/** Tactile rounded selection card for master-detail sidebars. */
export function RailListItem({
  title,
  subtitle,
  meta,
  badge,
  progress,
  active = false,
  onClick,
  className,
}: RailListItemProps): React.JSX.Element {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "block w-full cursor-pointer rounded-3xl border px-4 py-3 text-left transition-all outline-none focus-visible:ring-3 focus-visible:ring-primary/20",
        active
          ? "border-primary bg-primary/8 shadow-xs"
          : "border-border bg-card hover:border-primary/40 hover:bg-muted/40",
        className
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-foreground">
            {title}
          </p>
          {subtitle ? (
            <p className="mt-0.5 truncate text-xs text-muted-foreground">
              {subtitle}
            </p>
          ) : null}
        </div>
        {badge ? <div className="shrink-0">{badge}</div> : null}
      </div>

      {meta ? (
        <div className="mt-2 flex items-center justify-between gap-2 text-xs text-muted-foreground">
          {meta}
        </div>
      ) : null}

      {progress !== undefined ? (
        <ProgressMeter value={progress} size="xs" tone="auto" className="mt-2.5" />
      ) : null}
    </button>
  );
}
