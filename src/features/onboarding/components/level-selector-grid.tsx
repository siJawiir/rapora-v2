"use client";

import { CheckCircle2 } from "lucide-react";
import {
  EDUCATION_LEVEL_OPTIONS,
  type EducationLevelValue,
} from "@/config/education-levels";
import { cn } from "@/lib/utils";

interface LevelSelectorGridProps {
  value: EducationLevelValue;
  onChange: (value: EducationLevelValue) => void;
}

export function LevelSelectorGrid({
  value,
  onChange,
}: LevelSelectorGridProps): React.JSX.Element {
  return (
    <div className="grid gap-2.5 sm:grid-cols-3">
      {EDUCATION_LEVEL_OPTIONS.map((item) => {
        const active = value === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => { onChange(item.id); }}
            className={cn(
              "cursor-pointer rounded-xl border p-3 text-left transition-all",
              active
                ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                : "border-border/80 hover:bg-muted/50"
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-foreground">
                {item.label}
              </span>
              {active && <CheckCircle2 className="size-4 shrink-0 text-primary" />}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">{item.desc}</p>
          </button>
        );
      })}
    </div>
  );
}
