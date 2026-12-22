"use client";

import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { InputOption } from "@/components/ui/input-option";
import type {
  CocurricularActivityItem,
  CocurricularClassOption,
} from "@/features/assessment/types/assessment.types";

interface CocurricularDetailHeaderProps {
  activity: CocurricularActivityItem;
  dimensionCount: number;
  studentCount: number;
  classGroups: CocurricularClassOption[];
  activeClassId: string;
  canManage: boolean;
  onSelectClass: (classGroupId: string) => void;
  onEdit: () => void;
  onDelete: () => void;
  onBackToList: () => void;
}

export function CocurricularDetailHeader({
  activity,
  dimensionCount,
  studentCount,
  classGroups,
  activeClassId,
  canManage,
  onSelectClass,
  onEdit,
  onDelete,
  onBackToList,
}: CocurricularDetailHeaderProps): React.JSX.Element {
  return (
    <div className="flex flex-col gap-3 border-b border-border pb-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 space-y-1">
        <button
          type="button"
          onClick={onBackToList}
          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline lg:hidden"
        >
          <ArrowLeft className="size-3.5" />
          <span>Semua Kegiatan</span>
        </button>
        <h2 className="truncate text-base font-semibold text-foreground">
          {activity.title}
        </h2>
        <p className="text-xs text-muted-foreground">
          {activity.theme ? `${activity.theme} · ` : ""}
          {dimensionCount} dimensi · {studentCount} siswa
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {classGroups.length > 0 ? (
          <div className="w-44">
            <InputOption
              value={activeClassId}
              onValueChange={(id) => {
                if (id) onSelectClass(id);
              }}
              options={classGroups.map((c) => ({ value: c.id, label: c.name }))}
              clearable={false}
              searchable={false}
              size="sm"
            />
          </div>
        ) : null}
        {canManage ? (
          <>
            <Button
              type="button"
              size="icon-sm"
              variant="ghost"
              onClick={onEdit}
              aria-label="Edit kegiatan"
            >
              <Pencil className="size-4 text-muted-foreground" />
            </Button>
            <Button
              type="button"
              size="icon-sm"
              variant="ghost"
              onClick={onDelete}
              aria-label="Hapus kegiatan"
            >
              <Trash2 className="size-4 text-destructive" />
            </Button>
          </>
        ) : null}
      </div>
    </div>
  );
}

