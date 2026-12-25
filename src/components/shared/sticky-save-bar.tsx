"use client";

import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StickyActionBar } from "@/components/ui/sticky-action-bar";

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

  const summaryText = label ?? `${dirtyCount} perubahan belum disimpan`;

  return (
    <StickyActionBar
      floating
      left={
        <div className="flex min-w-0 items-center gap-2">
          <span className="size-2 shrink-0 animate-pulse rounded-full bg-amber-500" />
          <span className="truncate text-xs font-semibold text-foreground sm:text-[13px]">
            {summaryText}
          </span>
        </div>
      }
      right={
        <>
          {onReset ? (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              disabled={isSaving}
              onClick={onReset}
              className="px-2.5 sm:px-3.5"
            >
              Reset
            </Button>
          ) : null}
          <Button
            type="button"
            size="sm"
            disabled={isSaving}
            onClick={onSave}
          >
            <Save />
            <span>{isSaving ? "Menyimpan..." : saveLabel}</span>
          </Button>
        </>
      }
    />
  );
}
