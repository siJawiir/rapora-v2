"use client";

import { Megaphone, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { EmptyState } from "@/components/feedback/empty-state";
import { Button } from "@/components/ui/button";
import {
  deleteAnnouncementAction,
  markAnnouncementReadAction,
} from "@/features/messages/actions/messages.actions";
import { AnnouncementCard } from "@/features/messages/components/announcement-card";
import { AnnouncementDialog } from "@/features/messages/components/announcement-dialog";
import { AnnouncementReadersDialog } from "@/features/messages/components/announcement-readers-dialog";
import type {
  AnnouncementClassOption,
  AnnouncementItem,
} from "@/features/messages/types/message.types";

interface AnnouncementsPanelProps {
  announcements: AnnouncementItem[];
  classes: AnnouncementClassOption[];
  canManage: boolean;
}

export function AnnouncementsPanel({
  announcements,
  classes,
  canManage,
}: AnnouncementsPanelProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [readersItem, setReadersItem] = useState<AnnouncementItem | null>(null);

  function handleMarkRead(id: string): void {
    startTransition(async () => {
      const res = await markAnnouncementReadAction({ id });
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      router.refresh();
    });
  }

  function handleDelete(id: string): void {
    startTransition(async () => {
      const res = await deleteAnnouncementAction({ id });
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      toast.success("Pengumuman dihapus.");
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      {canManage && (
        <div className="flex justify-end">
          <Button type="button" size="sm" onClick={() => { setDialogOpen(true); }}>
            <Plus className="size-3.5" />
            <span>Buat Pengumuman</span>
          </Button>
        </div>
      )}

      {announcements.length === 0 ? (
        <EmptyState
          icon={<Megaphone className="size-6" />}
          title="Belum ada pengumuman sekolah"
          description="Pengumuman penting untuk guru, wali murid, maupun siswa akan tampil di sini."
        />
      ) : (
        <div className="space-y-3">
          {announcements.map((item) => (
            <AnnouncementCard
              key={item.id}
              item={item}
              canManage={canManage}
              disabled={isPending}
              onMarkRead={handleMarkRead}
              onDelete={handleDelete}
              onViewReaders={setReadersItem}
            />
          ))}
        </div>
      )}

      <AnnouncementDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        classes={classes}
      />

      <AnnouncementReadersDialog
        announcement={readersItem}
        onClose={() => { setReadersItem(null); }}
      />
    </div>
  );
}
