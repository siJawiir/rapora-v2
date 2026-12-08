"use client";

import { ChevronRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { CocurricularActivityItem } from "@/features/assessment/types/assessment.types";
import { cn } from "@/lib/utils";

interface CocurricularSidebarProps {
  activities: CocurricularActivityItem[];
  activeId: string;
  canManage: boolean;
  onSelect: (activityId: string) => void;
  onCreate: () => void;
}

export function CocurricularSidebar({
  activities,
  activeId,
  canManage,
  onSelect,
  onCreate,
}: CocurricularSidebarProps): React.JSX.Element {
  return (
    <aside className="space-y-2.5">
      {canManage ? (
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={onCreate}
          className="h-10 w-full justify-center sm:h-9"
        >
          <Plus className="size-3.5" />
          <span>Buat Kegiatan Kokurikuler</span>
        </Button>
      ) : null}

      <div className="space-y-2">
        {activities.map((item) => {
          const active = item.id === activeId;
          const subtitle = item.theme ?? `${item.classGroupIds.length} rombel`;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => { onSelect(item.id); }}
              className={cn(
                "flex w-full items-center justify-between gap-2.5 rounded-xl border p-3 text-left transition-colors",
                active
                  ? "border-primary bg-primary/5 ring-1 ring-primary/20"
                  : "border-border bg-card hover:border-primary/40 hover:bg-muted/30"
              )}
            >
              <div className="min-w-0 flex-1 space-y-1">
                <p className="truncate text-sm font-semibold text-foreground">
                  {item.title}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {subtitle} · {item.dimensionCodes.length} dimensi · {item.assessedCount} dinilai
                </p>
              </div>
              <ChevronRight className="size-4 shrink-0 text-muted-foreground lg:hidden" />
            </button>
          );
        })}

        {activities.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
            Belum ada kegiatan pada semester ini.
          </p>
        ) : null}
      </div>
    </aside>
  );
}

