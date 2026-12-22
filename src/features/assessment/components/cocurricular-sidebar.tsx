"use client";

import { ChevronRight, Plus } from "lucide-react";
import { RailListItem } from "@/components/shared/rail-list-item";
import { Button } from "@/components/ui/button";
import type { CocurricularActivityItem } from "@/features/assessment/types/assessment.types";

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
          const subtitle = item.theme ?? `${item.classGroupIds.length} rombel`;
          return (
            <RailListItem
              key={item.id}
              title={item.title}
              subtitle={subtitle}
              active={item.id === activeId}
              badge={<ChevronRight className="size-4 text-muted-foreground lg:hidden" />}
              meta={
                <>
                  <span className="tabular-nums">{item.dimensionCodes.length} dimensi</span>
                  <span className="tabular-nums">{item.assessedCount} dinilai</span>
                </>
              }
              onClick={() => {
                onSelect(item.id);
              }}
            />
          );
        })}

        {activities.length === 0 ? (
          <p className="rounded-[20px] border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
            Belum ada kegiatan pada semester ini.
          </p>
        ) : null}
      </div>
    </aside>
  );
}
