"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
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
import { queryKeys } from "@/lib/query-keys";

interface NotificationsResponseDto {
  unreadCount: number;
  items: NotificationItemDto[];
}

async function fetchNotifications(): Promise<NotificationsResponseDto> {
  const res = await fetch("/api/notifications", { cache: "no-store" });
  if (!res.ok) {
    throw new Error("Gagal memuat notifikasi.");
  }
  return (await res.json()) as NotificationsResponseDto;
}

async function patchNotification(
  payload: { markAll: true } | { notificationId: string }
): Promise<void> {
  const res = await fetch("/api/notifications", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error("Gagal memperbarui status notifikasi.");
  }
}

export function NotificationBell(): React.JSX.Element {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [filterUnread, setFilterUnread] = useState(false);

  const { data, refetch } = useQuery({
    queryKey: queryKeys.notifications.list(),
    queryFn: fetchNotifications,
    refetchInterval: 60_000,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
    staleTime: 30_000,
  });

  const markAllMutation = useMutation({
    mutationFn: async () => {
      await patchNotification({ markAll: true });
    },
    onMutate: () => {
      queryClient.setQueryData<NotificationsResponseDto>(
        queryKeys.notifications.list(),
        (prev) =>
          prev
            ? {
                unreadCount: 0,
                items: prev.items.map((item) => ({ ...item, isRead: true })),
              }
            : prev
      );
    },
    onSettled: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.notifications.all,
      });
    },
  });

  const markOneMutation = useMutation({
    mutationFn: async (notificationId: string) => {
      await patchNotification({ notificationId });
    },
    onMutate: (notificationId) => {
      queryClient.setQueryData<NotificationsResponseDto>(
        queryKeys.notifications.list(),
        (prev) => {
          if (!prev) return prev;
          return {
            unreadCount: Math.max(0, prev.unreadCount - 1),
            items: prev.items.map((item) =>
              item.id === notificationId ? { ...item, isRead: true } : item
            ),
          };
        }
      );
    },
  });

  const unreadCount = data?.unreadCount ?? 0;
  const items = data?.items ?? [];

  function handleItemClick(item: NotificationItemDto): void {
    if (!item.isRead) {
      markOneMutation.mutate(item.id);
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
        if (nextOpen) {
          void refetch();
        }
      }}
    >
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="icon-header"
            aria-label="Pusat Notifikasi"
            className="relative bg-card text-foreground hover:text-primary"
          />
        }
      >
        <Bell className="size-4" />
        {unreadCount > 0 ? (
          <span className="absolute -top-1 -right-1 flex min-w-[18px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] leading-[18px] font-bold text-white tabular-nums ring-2 ring-card">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        ) : null}
      </PopoverTrigger>

      <PopoverContent
        align="end"
        className="w-[min(360px,calc(100vw-1.5rem))] overflow-hidden p-0"
      >
        <NotificationBellContent
          unreadCount={unreadCount}
          items={items}
          filterUnread={filterUnread}
          onFilterChange={setFilterUnread}
          onMarkAllRead={() => {
            markAllMutation.mutate();
          }}
          onItemClick={handleItemClick}
        />
      </PopoverContent>
    </Popover>
  );
}
