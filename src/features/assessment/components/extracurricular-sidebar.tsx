"use client";

import { ChevronRight, Plus } from "lucide-react";
import { RailListItem } from "@/components/shared/rail-list-item";
import { Button } from "@/components/ui/button";
import type { ExtracurricularOption } from "@/features/assessment/types/assessment.types";

interface ExtracurricularSidebarProps {
  extracurriculars: ExtracurricularOption[];
  activeId: string;
  canManage: boolean;
  onSelect: (extraId: string) => void;
  onCreate: () => void;
}

export function ExtracurricularSidebar({
  extracurriculars,
  activeId,
  canManage,
  onSelect,
  onCreate,
}: ExtracurricularSidebarProps): React.JSX.Element {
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
          <span>Buat Ekstrakurikuler</span>
        </Button>
      ) : null}

      <div className="space-y-2">
        {extracurriculars.map((item) => {
          const coach = item.coachName ?? item.externalCoachName;
          const subtitle = coach ?? undefined;
          return (
            <RailListItem
              key={item.id}
              title={item.name}
              subtitle={subtitle}
              active={item.id === activeId}
              badge={<ChevronRight className="size-4 text-muted-foreground lg:hidden" />}
              meta={<span className="tabular-nums">{item.memberCount} anggota</span>}
              onClick={() => {
                onSelect(item.id);
              }}
            />
          );
        })}

        {extracurriculars.length === 0 ? (
          <p className="rounded-[20px] border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
            Belum ada ekstrakurikuler terdaftar.
          </p>
        ) : null}
      </div>
    </aside>
  );
}
