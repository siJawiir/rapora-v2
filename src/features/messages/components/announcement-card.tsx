"use client";

import { Check, Pin, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type {
  AnnouncementItem,
  AnnouncementTarget,
} from "@/features/messages/types/message.types";

interface AnnouncementCardProps {
  item: AnnouncementItem;
  canManage: boolean;
  disabled: boolean;
  onMarkRead: (id: string) => void;
  onDelete: (id: string) => void;
}

const TARGET_LABEL: Record<AnnouncementTarget, string> = {
  ALL: "Semua",
  STAFF: "Guru & Staf",
  GUARDIANS: "Ortu & Siswa",
};

export function AnnouncementCard({
  item,
  canManage,
  disabled,
  onMarkRead,
  onDelete,
}: AnnouncementCardProps): React.JSX.Element {
  return (
    <Card>
      <CardContent className="space-y-2.5 p-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {item.isPinned && (
            <Badge variant="warning" className="gap-1">
              <Pin className="size-3" />
              <span>Disematkan</span>
            </Badge>
          )}
          <Badge variant="outline">{TARGET_LABEL[item.target]}</Badge>
          <h3 className="text-sm font-semibold text-foreground">{item.title}</h3>
          <div className="ml-auto flex shrink-0 items-center gap-1">
            {!item.isReadByMe && (
              <Button type="button" size="sm" variant="ghost" disabled={disabled} onClick={() => { onMarkRead(item.id); }}>
                <Check className="size-3.5 text-emerald-600" />
                <span>Tandai Dibaca</span>
              </Button>
            )}
            {canManage && (
              <Button type="button" size="icon-sm" variant="ghost" disabled={disabled} onClick={() => { onDelete(item.id); }} aria-label="Hapus pengumuman">
                <Trash2 className="size-4 text-destructive" />
              </Button>
            )}
          </div>
        </div>

        <p className="whitespace-pre-line text-sm text-muted-foreground">{item.body}</p>
        <p className="text-[11px] text-muted-foreground">
          Oleh {item.createdByName} · {item.publishAt.slice(0, 10)} · {item.readCount} pembaca
        </p>
      </CardContent>
    </Card>
  );
}
