"use client";

import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";

interface StickySaveBarProps {
  dirtyCount: number;
  label?: string;
  isSaving: boolean;
  saveLabel?: string;
  onSave: () => void;
  onReset?: () => void;
}

export function StickySaveBar({
  dirtyCount,
  label,
  isSaving,
  saveLabel = "Simpan",
  onSave,
  onReset,
}: StickySaveBarProps): React.JSX.Element | null {
  if (dirtyCount <= 0) return null;

  const summary = label ?? `${dirtyCount} perubahan belum disimpan`;

  return (
    <div className="fixed inset-x-3 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-40 lg:sticky lg:inset-x-auto lg:bottom-3">
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 rounded-xl border border-border bg-card/95 px-3.5 py-2.5 shadow-lg backdrop-blur-md">
        <div className="flex min-w-0 items-center gap-2">
          <span className="size-2 shrink-0 rounded-full bg-amber-500" />
          <span className="truncate text-xs font-medium text-foreground sm:text-sm">
            {summary}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {onReset ? (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              disabled={isSaving}
              onClick={onReset}
              className="h-10 sm:h-9"
            >
              Reset
            </Button>
          ) : null}
          <Button
            type="button"
            size="sm"
            disabled={isSaving}
            onClick={onSave}
            className="h-10 px-4 sm:h-9"
          >
            <Save className="size-3.5" />
            <span>{isSaving ? "Menyimpan..." : saveLabel}</span>
          </Button>
        </div>
      </div>
    </div>
  );
}

