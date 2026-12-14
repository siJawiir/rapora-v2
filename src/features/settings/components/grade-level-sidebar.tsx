"use client";

import { ChevronRight } from "lucide-react";
import { Scrollable } from "@/components/ui/scrollable";
import { cn } from "@/lib/utils";

export interface GradeLevelSummaryItem {
  id: string;
  name: string;
  phase: string;
  subjectCount: number;
  classNames: string[];
}

interface GradeLevelSidebarProps {
  levels: GradeLevelSummaryItem[];
  activeLevelId: string;
  onSelect: (id: string) => void;
}

export function GradeLevelSidebar({
  levels,
  activeLevelId,
  onSelect,
}: GradeLevelSidebarProps): React.JSX.Element {
  return (
    <aside className="lg:sticky lg:top-[4.5rem]">
      <Scrollable className="lg:max-h-[calc(100dvh-10rem)] lg:pr-1">
        <div className="space-y-2">
          {levels.map((lvl) => {
            const active = lvl.id === activeLevelId;
            return (
              <button
                key={lvl.id}
                type="button"
                onClick={() => { onSelect(lvl.id); }}
                className={cn(
                  "flex w-full items-center justify-between gap-2.5 rounded-xl border p-3 text-left transition-colors",
                  active
                    ? "border-primary bg-primary/5 ring-1 ring-primary/20"
                    : "border-border bg-card hover:border-primary/40 hover:bg-muted/30"
                )}
              >
                <div className="min-w-0 flex-1 space-y-0.5">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {lvl.name}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    Fase {lvl.phase} · {lvl.subjectCount} mapel · {lvl.classNames.length} rombel
                  </p>
                </div>
                <ChevronRight className="size-4 shrink-0 text-muted-foreground lg:hidden" />
              </button>
            );
          })}
        </div>
      </Scrollable>
    </aside>
  );
}
