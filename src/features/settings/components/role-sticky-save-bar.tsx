"use client";

import { Check, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";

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
    <div className="sticky bottom-20 z-20 lg:bottom-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/30 bg-card/95 px-4 py-3 shadow-lg backdrop-blur-md">
        <div className="flex items-center gap-2.5">
          <span className="size-2 shrink-0 rounded-full bg-primary" />
          <div className="space-y-0.5">
            <p className="text-sm font-medium text-foreground">
              Ada perubahan hak akses yang belum disimpan
            </p>
            <p className="text-xs text-muted-foreground tabular-nums">
              {activeCount} izin aktif
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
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
        </div>
      </div>
    </div>
  );
}
