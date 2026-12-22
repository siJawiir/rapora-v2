"use client";

import { Bell } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  NotificationBellContent,
  type NotificationItemDto,
} from "@/components/portal/notification-bell-content";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface NotificationsResponseDto {
  unreadCount: number;
  items: NotificationItemDto[];
}

export function NotificationBell(): React.JSX.Element {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [filterUnread, setFilterUnread] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [items, setItems] = useState<NotificationItemDto[]>([]);

  async function loadNotifications(): Promise<void> {
    try {
      const res = await fetch("/api/notifications", { cache: "no-store" });
      if (!res.ok) return;
      const payload = (await res.json()) as NotificationsResponseDto;
      setUnreadCount(payload.unreadCount);
      setItems(payload.items);
    } catch {
      // Abaikan error jaringan latar belakang
    }
  }

  useEffect(() => {
    let cancelled = false;
    fetch("/api/notifications", { cache: "no-store" })
      .then((res) => (res.ok ? (res.json() as Promise<NotificationsResponseDto>) : null))
      .then((payload) => {
        if (cancelled || !payload) return;
        setUnreadCount(payload.unreadCount);
        setItems(payload.items);
      })
      .catch(() => {
        // Abaikan error jaringan latar belakang
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleMarkAllRead(): Promise<void> {
    const res = await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAll: true }),
    });
    if (!res.ok) return;
    setUnreadCount(0);
    setItems((prev) => prev.map((item) => ({ ...item, isRead: true })));
  }

  async function handleItemClick(item: NotificationItemDto): Promise<void> {
    if (!item.isRead) {
      await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notificationId: item.id }),
      }).catch(() => undefined);
      setUnreadCount((c) => Math.max(0, c - 1));
      setItems((prev) => prev.map((n) => (n.id === item.id ? { ...n, isRead: true } : n)));
    }
    setOpen(false);
    if (item.link) {
      router.push(item.link);
    }
  }

  return (
    <Popover
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (nextOpen) void loadNotifications();
      }}
    >
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Pusat Notifikasi"
            className="relative rounded-lg"
          />
        }
      >
        <Bell className="size-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] leading-4 font-bold text-white tabular-nums">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </PopoverTrigger>

      <PopoverContent align="end" className="w-[min(360px,calc(100vw-1.5rem))] overflow-hidden p-0">
        <NotificationBellContent
          unreadCount={unreadCount}
          items={items}
          filterUnread={filterUnread}
          onFilterChange={setFilterUnread}
          onMarkAllRead={() => { void handleMarkAllRead(); }}
          onItemClick={(item) => { void handleItemClick(item); }}
        />
      </PopoverContent>
    </Popover>
  );
}
