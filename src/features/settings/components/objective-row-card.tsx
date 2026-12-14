"use client";

import { Archive, Pencil } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export interface ObjectiveRowItem {
  id: string;
  code: string;
  description: string;
  shortDescription: string | null;
  domain: string;
  termType: string | null;
  kktp: number | null;
  assessmentCount: number;
  subject: { id: string; code: string; name: string };
  gradeLevel: { id: string; name: string };
}

interface ObjectiveRowCardProps {
  objective: ObjectiveRowItem;
  onEdit: (objective: ObjectiveRowItem) => void;
  onArchive: (objective: ObjectiveRowItem) => void;
}

export function ObjectiveRowCard({
  objective: obj,
  onEdit,
  onArchive,
}: ObjectiveRowCardProps): React.JSX.Element {
  return (
    <div className="flex items-start justify-between gap-3 px-4 py-3 text-sm">
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="default">{obj.code}</Badge>
          <Badge variant="outline">{obj.subject.name}</Badge>
          <Badge variant="secondary">{obj.gradeLevel.name}</Badge>
          {obj.domain !== "GENERAL" ? <Badge variant="outline">{obj.domain}</Badge> : null}
          {obj.termType ? <Badge variant="outline">{obj.termType}</Badge> : null}
          {obj.kktp !== null ? (
            <span className="text-xs text-muted-foreground tabular-nums">
              KKTP {obj.kktp}
            </span>
          ) : null}
          {obj.assessmentCount > 0 ? (
            <span className="text-xs text-muted-foreground tabular-nums">
              · Dipakai di {obj.assessmentCount} penilaian
            </span>
          ) : null}
        </div>
        <p className="text-foreground">{obj.description}</p>
        {obj.shortDescription ? (
          <p className="text-xs text-muted-foreground">
            Ringkasan rapor: {obj.shortDescription}
          </p>
        ) : null}
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <Button
          type="button"
          size="icon-sm"
          variant="ghost"
          aria-label={`Edit ${obj.code}`}
          onClick={() => { onEdit(obj); }}
        >
          <Pencil className="size-4" />
        </Button>
        <Button
          type="button"
          size="icon-sm"
          variant="ghost"
          aria-label={`Arsipkan ${obj.code}`}
          onClick={() => { onArchive(obj); }}
        >
          <Archive className="size-4 text-destructive" />
        </Button>
      </div>
    </div>
  );
}
