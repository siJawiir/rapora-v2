"use client";

import { CheckCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Scrollable } from "@/components/ui/scrollable";
import { cn } from "@/lib/utils";

export interface NotificationItemDto {
  id: string;
  type: string;
  title: string;
  body: string;
  link: string | null;
  isRead: boolean;
  createdAt: string;
}

interface NotificationBellContentProps {
  unreadCount: number;
  items: NotificationItemDto[];
  filterUnread: boolean;
  onFilterChange: (unreadOnly: boolean) => void;
  onMarkAllRead: () => void;
  onItemClick: (item: NotificationItemDto) => void;
}

export function NotificationBellContent({
  unreadCount,
  items,
  filterUnread,
  onFilterChange,
  onMarkAllRead,
  onItemClick,
}: NotificationBellContentProps): React.JSX.Element {
  const displayedItems = filterUnread ? items.filter((n) => !n.isRead) : items;

  return (
    <>
      <div className="flex items-center justify-between gap-2 border-b border-border px-3.5 py-2.5">
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-bold text-foreground">Notifikasi</span>
          {unreadCount > 0 && (
            <Badge variant="danger" className="text-[10px] tabular-nums">
              {unreadCount} baru
            </Badge>
          )}
        </div>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={onMarkAllRead}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline"
          >
            <CheckCheck className="size-3.5" />
            <span>Baca semua</span>
          </button>
        )}
      </div>

      <div className="flex items-center gap-1.5 border-b border-border/70 px-3 py-2">
        <button
          type="button"
          onClick={() => { onFilterChange(false); }}
          className={cn(
            "rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors",
            !filterUnread ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
          )}
        >
          Semua
        </button>
        <button
          type="button"
          onClick={() => { onFilterChange(true); }}
          className={cn(
            "rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors",
            filterUnread ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
          )}
        >
          Belum Dibaca
        </button>
      </div>

      <Scrollable className="max-h-80">
        {displayedItems.length === 0 ? (
          <p className="p-6 text-center text-xs text-muted-foreground">
            {filterUnread ? "Tidak ada notifikasi belum dibaca." : "Belum ada notifikasi."}
          </p>
        ) : (
          <div className="divide-y divide-border/70">
            {displayedItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => { onItemClick(item); }}
                className={cn(
                  "w-full px-3.5 py-2.5 text-left transition-colors hover:bg-muted/50",
                  !item.isRead && "bg-primary/5"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-semibold text-foreground">{item.title}</span>
                  {!item.isRead && <span className="size-2 shrink-0 rounded-full bg-primary" />}
                </div>
                <p className="mt-0.5 line-clamp-2 text-[11px] text-muted-foreground">{item.body}</p>
                <p className="mt-1 text-[10px] text-muted-foreground tabular-nums">
                  {item.createdAt.slice(0, 16).replace("T", " ")}
                </p>
              </button>
            ))}
          </div>
        )}
      </Scrollable>
    </>
  );
}
