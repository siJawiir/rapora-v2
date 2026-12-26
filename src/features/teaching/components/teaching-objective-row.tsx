"use client";

import { Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { TeachingObjectiveItem } from "@/features/teaching/types/teaching.types";

interface TeachingObjectiveRowProps {
  objective: TeachingObjectiveItem;
  isK13: boolean;
  canManageObjectives: boolean;
  isPending: boolean;
  onArchive: (objective: TeachingObjectiveItem) => void;
}

function getDomainLabel(domain: TeachingObjectiveItem["domain"]): string {
  if (domain === "KI3_KNOWLEDGE") return "KI-3 Pengetahuan";
  if (domain === "KI4_SKILL") return "KI-4 Keterampilan";
  return "Umum";
}

export function TeachingObjectiveRow({
  objective: obj,
  isK13,
  canManageObjectives,
  isPending,
  onArchive,
}: TeachingObjectiveRowProps): React.JSX.Element {
  return (
    <div className="flex items-start justify-between gap-3 px-3.5 py-3 sm:px-4 sm:py-3.5">
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="default">{obj.code}</Badge>
          {isK13 ? <Badge variant="outline">{getDomainLabel(obj.domain)}</Badge> : null}
          {obj.termType ? <Badge variant="outline">{obj.termType}</Badge> : null}
          {obj.kktp !== null ? (
            <span className="text-xs text-muted-foreground tabular-nums">
              KKTP {obj.kktp}
            </span>
          ) : null}
        </div>
        <p className="text-[13px] leading-relaxed text-foreground sm:text-sm">
          {obj.description}
        </p>
        {obj.shortDescription ? (
          <p className="text-xs text-muted-foreground">
            Ringkasan rapor: {obj.shortDescription}
          </p>
        ) : null}
      </div>

      {canManageObjectives ? (
        <Button
          type="button"
          size="icon-sm"
          variant="ghost"
          disabled={isPending}
          aria-label={`Arsipkan ${obj.code}`}
          onClick={() => { onArchive(obj); }}
        >
          <Trash2 className="size-4 text-destructive" />
        </Button>
      ) : null}
    </div>
  );
}
