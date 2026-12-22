"use client";

import { Check, ChevronLeft, ChevronRight, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import type { SubjectPhotoItem } from "@/lib/subject-photo-helpers";

interface SubjectPhotoCardProps {
  photo: SubjectPhotoItem;
  orderNumber?: number;
  canWrite: boolean;
  canMoveUp: boolean;
  canMoveDown: boolean;
  isBusy: boolean;
  onSaveCaption: (id: string, caption: string) => void;
  onToggleReport: (id: string, next: boolean) => void;
  onMove: (id: string, direction: "up" | "down") => void;
  onRequestDelete: (photo: SubjectPhotoItem) => void;
}

export function SubjectPhotoCard({
  photo,
  orderNumber,
  canWrite,
  canMoveUp,
  canMoveDown,
  isBusy,
  onSaveCaption,
  onToggleReport,
  onMove,
  onRequestDelete,
}: SubjectPhotoCardProps): React.JSX.Element {
  const [captionDraft, setCaptionDraft] = useState(photo.caption ?? "");

  function commitCaption(): void {
    const trimmed = captionDraft.trim();
    const current = photo.caption ?? "";
    if (!canWrite || trimmed === current) return;
    onSaveCaption(photo.id, trimmed);
  }

  return (
    <div className="group flex min-w-0 flex-col overflow-hidden rounded-[20px] border border-border bg-card transition-all hover:border-primary/40">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photo.url}
          alt={photo.caption ?? "Foto kegiatan siswa"}
          className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          loading="lazy"
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-black/55 to-transparent" />
        {photo.showInReport ? (
          <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-sm">
            <Check className="size-3" />
            <span>Di Rapor</span>
          </span>
        ) : (
          <span className="absolute top-2.5 left-2.5 inline-flex items-center rounded-full bg-black/60 px-2.5 py-0.5 text-[10px] font-medium text-white/85 backdrop-blur-xs">
            Galeri
          </span>
        )}
        {orderNumber !== undefined ? (
          <span className="absolute top-2.5 right-2.5 inline-flex items-center rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs tabular-nums">
            #{orderNumber}
          </span>
        ) : null}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-3 p-3.5">
        <Input
          value={captionDraft}
          disabled={!canWrite || isBusy}
          maxLength={160}
          placeholder="Tambah keterangan kegiatan..."
          onChange={(e) => {
            setCaptionDraft(e.target.value);
          }}
          onBlur={commitCaption}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.currentTarget.blur();
            }
          }}
          className="h-9 w-full min-w-0 border-transparent bg-muted/40 text-xs hover:border-border focus:border-primary focus:bg-card"
        />

        <div className="flex min-w-0 items-center justify-between gap-2 pt-0.5">
          <label className="flex shrink-0 cursor-pointer items-center gap-2 text-xs font-medium whitespace-nowrap text-muted-foreground hover:text-foreground">
            <Switch
              size="sm"
              checked={photo.showInReport}
              disabled={!canWrite || isBusy}
              onCheckedChange={(checked) => {
                onToggleReport(photo.id, checked);
              }}
            />
            <span>Di rapor</span>
          </label>

          {canWrite ? (
            <div className="flex shrink-0 items-center gap-0.5">
              <Button
                type="button"
                size="icon-xs"
                variant="ghost"
                disabled={!canMoveUp || isBusy}
                title="Geser kiri"
                aria-label="Geser foto ke kiri"
                onClick={() => {
                  onMove(photo.id, "up");
                }}
              >
                <ChevronLeft className="size-3.5" />
              </Button>
              <Button
                type="button"
                size="icon-xs"
                variant="ghost"
                disabled={!canMoveDown || isBusy}
                title="Geser kanan"
                aria-label="Geser foto ke kanan"
                onClick={() => {
                  onMove(photo.id, "down");
                }}
              >
                <ChevronRight className="size-3.5" />
              </Button>
              <Button
                type="button"
                size="icon-xs"
                variant="ghost"
                disabled={isBusy}
                title="Hapus foto"
                aria-label="Hapus foto"
                onClick={() => {
                  onRequestDelete(photo);
                }}
                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
              >
                <Trash2 className="size-3.5" />
              </Button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
