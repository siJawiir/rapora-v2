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
  3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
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
        "space-y-3 rounded-3xl border border-border bg-muted/25 p-4",
        className
      )}
    >
      <div className="border-b border-border/80 pb-2">
        <legend className="text-[13px] font-semibold text-foreground">{label}</legend>
        {description ? (
          <p className="mt-0.5 text-xs text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>
      <div className={cn("grid gap-3", GRID_COLUMN_CLASSES[columns])}>
        {children}
      </div>
    </fieldset>
  );
}
