"use client";

import { Check, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StickyActionBar } from "@/components/ui/sticky-action-bar";

interface RoleStickySaveBarProps {
  visible: boolean;
  activeCount: number;
  isPending: boolean;
  canSave: boolean;
  onDiscard: () => void;
  onSave: () => void;
}

export function RoleStickySaveBar({
  visible,
  activeCount,
  isPending,
  canSave,
  onDiscard,
  onSave,
}: RoleStickySaveBarProps): React.JSX.Element | null {
  if (!visible) return null;

  return (
    <StickyActionBar
      floating
      left={
        <div className="flex items-center gap-2.5">
          <span className="size-2 shrink-0 rounded-full bg-primary" />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-foreground">
              Perubahan hak akses belum disimpan
            </p>
            <p className="text-xs text-muted-foreground tabular-nums">
              {activeCount} izin aktif
            </p>
          </div>
        </div>
      }
      right={
        <>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={isPending}
            onClick={onDiscard}
          >
            <X className="size-3.5" />
            <span>Batal</span>
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={!canSave || isPending}
            onClick={onSave}
          >
            {isPending ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Check className="size-3.5" />
            )}
            <span>{isPending ? "Menyimpan..." : "Simpan Perubahan"}</span>
          </Button>
        </>
      }
    />
  );
}
