"use client";

import { Check, Eye, Pin, Share2, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { AnnouncementItem } from "@/features/messages/types/message.types";
import { buildWhatsAppBroadcastLink } from "@/server/notifications/channels";

interface AnnouncementCardProps {
  item: AnnouncementItem;
  canManage: boolean;
  disabled: boolean;
  onMarkRead: (id: string) => void;
  onDelete: (id: string) => void;
  onViewReaders: (item: AnnouncementItem) => void;
}

function getTargetBadgeLabel(item: AnnouncementItem): string {
  switch (item.target) {
    case "STAFF":
      return "Guru & Staf";
    case "GUARDIANS":
      return "Ortu & Siswa";
    case "CLASS_GROUP":
      return item.classGroupName ? `Rombel ${item.classGroupName}` : "Per Rombel";
    default:
      return "Semua";
  }
}

export function AnnouncementCard({
  item,
  canManage,
  disabled,
  onMarkRead,
  onDelete,
  onViewReaders,
}: AnnouncementCardProps): React.JSX.Element {
  const waUrl = buildWhatsAppBroadcastLink(item.title, item.body);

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
          <Badge variant="outline">{getTargetBadgeLabel(item)}</Badge>
          <h3 className="text-sm font-semibold text-foreground">{item.title}</h3>
          <div className="ml-auto flex shrink-0 items-center gap-1">
            {!item.isReadByMe && (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                disabled={disabled}
                onClick={() => { onMarkRead(item.id); }}
              >
                <Check className="size-3.5 text-emerald-600" />
                <span>Tandai Dibaca</span>
              </Button>
            )}
            <Button
              size="sm"
              variant="ghost"
              aria-label="Bagikan ke WhatsApp"
              render={<a href={waUrl} target="_blank" rel="noreferrer" />}
              className="gap-1 text-xs text-emerald-700 hover:text-emerald-800 dark:text-emerald-400"
            >
              <Share2 className="size-3.5" />
              <span className="hidden sm:inline">WA</span>
            </Button>
            {canManage && (
              <Button
                type="button"
                size="icon-sm"
                variant="ghost"
                disabled={disabled}
                onClick={() => { onDelete(item.id); }}
                aria-label="Hapus pengumuman"
              >
                <Trash2 className="size-4 text-destructive" />
              </Button>
            )}
          </div>
        </div>

        <p className="whitespace-pre-line text-sm text-muted-foreground">{item.body}</p>
        <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
          <span>
            Oleh {item.createdByName} · {item.publishAt.slice(0, 10)}
          </span>
          <button
            type="button"
            onClick={() => { onViewReaders(item); }}
            className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
          >
            <Eye className="size-3" />
            <span>{item.readCount} pembaca</span>
          </button>
        </div>
      </CardContent>
    </Card>
  );
}
