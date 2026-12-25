"use client";

import type * as React from "react";
import { cn } from "@/lib/utils";

interface StickyActionBarProps {
  summary?: React.ReactNode;
  left?: React.ReactNode;
  right?: React.ReactNode;
  floating?: boolean;
  className?: string;
}

/** Floating glass capsule action bar for wizard footers, form editors, and bulk saves. */
export function StickyActionBar({
  summary,
  left,
  right,
  floating = false,
  className,
}: StickyActionBarProps): React.JSX.Element {
  return (
    <div
      className={cn(
        floating
          ? "fixed inset-x-3 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-40 lg:sticky lg:inset-x-auto lg:bottom-3"
          : "shrink-0 border-t border-border bg-card/95 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur-md sm:px-5 sm:py-3",
        className
      )}
    >
      <div
        className={cn(
          floating &&
            "mx-auto max-w-4xl rounded-full border border-border/80 bg-card/92 px-3 py-1.5 shadow-xl backdrop-blur-md sm:px-4 sm:py-2"
        )}
      >
        {summary ? <div className="mb-2">{summary}</div> : null}
        <div
          className={cn(
            "flex items-center justify-between gap-2",
            !floating && "flex-wrap"
          )}
        >
          <div className="flex min-w-0 flex-1 items-center gap-2">
            {left ?? <span />}
          </div>
          <div className="flex shrink-0 items-center justify-end gap-1.5 sm:gap-2">
            {right}
          </div>
        </div>
      </div>
    </div>
  );
}
