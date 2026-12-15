"use client";

import { FolderPlus, GraduationCap, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { GraduationSubView } from "@/features/graduation/hooks/use-graduation-batches";
import { cn } from "@/lib/utils";

interface GraduationPanelToolbarProps {
  subView: GraduationSubView;
  onSubViewChange: (view: GraduationSubView) => void;
  batchesCount: number;
  alumniCount: number;
  canManage: boolean;
  canCreateBatch: boolean;
  onCreateBatch: () => void;
}

export function GraduationPanelToolbar({
  subView,
  onSubViewChange,
  batchesCount,
  alumniCount,
  canManage,
  canCreateBatch,
  onCreateBatch,
}: GraduationPanelToolbarProps): React.JSX.Element {
  return (
    <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
      <div className="inline-flex w-full rounded-xl border border-border bg-muted/40 p-1 sm:w-auto">
        <button
          type="button"
          onClick={() => {
            onSubViewChange("batches");
          }}
          className={cn(
            "inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all sm:flex-none",
            subView === "batches"
              ? "bg-background text-foreground shadow-2xs"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <GraduationCap className="size-3.5" />
          <span>Batch Kelulusan ({batchesCount})</span>
        </button>
        <button
          type="button"
          onClick={() => {
            onSubViewChange("alumni");
          }}
          className={cn(
            "inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all sm:flex-none",
            subView === "alumni"
              ? "bg-background text-foreground shadow-2xs"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Users className="size-3.5" />
          <span>Direktori Alumni ({alumniCount})</span>
        </button>
      </div>

      {canManage && (
        <Button
          type="button"
          size="sm"
          disabled={!canCreateBatch}
          onClick={onCreateBatch}
          className="gap-1.5 text-xs"
        >
          <FolderPlus className="size-3.5" />
          <span>Buat Batch Kelulusan</span>
        </Button>
      )}
    </div>
  );
}
