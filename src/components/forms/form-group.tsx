"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface FormGroupProps {
  label: string;
  description?: string;
  children: ReactNode;
  columns?: 1 | 2 | 3;
  className?: string;
}

const GRID_COLUMN_CLASSES: Record<1 | 2 | 3, string> = {
  1: "grid-cols-1",
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-3",
};

export function FormGroup({
  label,
  description,
  children,
  columns = 2,
  className,
}: FormGroupProps): React.JSX.Element {
  return (
    <fieldset
      className={cn(
        "space-y-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/70 p-3.5",
        className
      )}
    >
      <div className="border-b border-slate-200/80 dark:border-slate-800 pb-2">
        <legend className="text-xs font-bold text-slate-800 dark:text-slate-200">{label}</legend>
        {description ? (
          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{description}</p>
        ) : null}
      </div>
      <div className={cn("grid gap-3", GRID_COLUMN_CLASSES[columns])}>{children}</div>
    </fieldset>
  );
}
