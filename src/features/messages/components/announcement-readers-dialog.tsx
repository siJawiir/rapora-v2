"use client";

import { CheckCircle2, Loader2 } from "lucide-react";
import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import { BaseDialog } from "@/components/ui/base-dialog";
import { ListSearchInput, PaginationBar } from "@/components/ui/pagination-bar";
import { Scrollable } from "@/components/ui/scrollable";
import { getAnnouncementReadersAction } from "@/features/messages/actions/messages.actions";
import type {
  AnnouncementItem,
  AnnouncementReaderItem,
} from "@/features/messages/types/message.types";
import { useClientPagination } from "@/hooks/use-client-pagination";

interface AnnouncementReadersDialogProps {
  announcement: AnnouncementItem | null;
  onClose: () => void;
}

export function AnnouncementReadersDialog({
  announcement,
  onClose,
}: AnnouncementReadersDialogProps): React.JSX.Element {
  const [isPending, startTransition] = useTransition();
  const [readers, setReaders] = useState<AnnouncementReaderItem[]>([]);

  useEffect(() => {
    if (!announcement) return;
    startTransition(async () => {
      const res = await getAnnouncementReadersAction({ announcementId: announcement.id });
      if (res.serverError || !res.data) {
        toast.error(res.serverError ?? "Gagal memuat daftar pembaca.");
        return;
      }
      setReaders(res.data);
    });
  }, [announcement]);

  const pagination = useClientPagination(readers, {
    defaultPageSize: 10,
    searchFilter: (item, q) => item.userName.toLowerCase().includes(q),
  });

  let listContent: React.ReactNode;
  if (isPending) {
    listContent = (
      <div className="flex items-center justify-center gap-2 py-8 text-xs text-muted-foreground">
        <Loader2 className="size-4 animate-spin" />
        <span>Memuat data pembaca...</span>
      </div>
    );
  } else if (pagination.paginatedItems.length === 0) {
    listContent = (
      <p className="py-8 text-center text-xs text-muted-foreground">
        Belum ada pengguna yang menandai pengumuman ini telah dibaca.
      </p>
    );
  } else {
    listContent = (
      <Scrollable className="max-h-72">
        <div className="divide-y divide-border/70 rounded-xl border border-border">
          {pagination.paginatedItems.map((reader) => (
            <div
              key={reader.userId}
              className="flex items-center justify-between gap-2 px-3 py-2.5 text-xs"
            >
              <span className="inline-flex items-center gap-2 font-medium text-foreground">
                <CheckCircle2 className="size-3.5 text-emerald-600" />
                <span>{reader.userName}</span>
              </span>
              <span className="text-[11px] text-muted-foreground tabular-nums">
                {reader.readAt.slice(0, 16).replace("T", " ")}
              </span>
            </div>
          ))}
        </div>
      </Scrollable>
    );
  }

  return (
    <BaseDialog
      open={Boolean(announcement)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title="Daftar Pembaca Pengumuman"
      description={announcement?.title}
      size="md"
    >
      <div className="space-y-3 pt-3">
        <ListSearchInput
          value={pagination.search}
          onChange={pagination.setSearch}
          placeholder="Cari nama pembaca..."
          totalCount={pagination.totalItems}
        />

        {listContent}

        <PaginationBar
          currentPage={pagination.page}
          pageSize={pagination.pageSize}
          totalItems={pagination.totalItems}
          totalPages={pagination.totalPages}
          onPageChange={pagination.setPage}
          onPageSizeChange={pagination.setPageSize}
        />
      </div>
    </BaseDialog>
  );
}
