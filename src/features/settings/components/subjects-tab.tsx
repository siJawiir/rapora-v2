"use client";

import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/portal/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  ListSearchInput,
  PaginationBar,
} from "@/components/ui/pagination-bar";
import { toggleSubjectStatusAction } from "@/features/settings/actions/curriculum.actions";
import {
  SubjectDialog,
  type SubjectRowItem,
} from "@/features/settings/components/subject-dialog";
import { SubjectRowCard } from "@/features/settings/components/subject-row-card";
import { useClientPagination } from "@/hooks/use-client-pagination";

interface SubjectsTabProps {
  subjects: SubjectRowItem[];
}

export function SubjectsTab({ subjects }: SubjectsTabProps): React.JSX.Element {
  const router = useRouter();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<SubjectRowItem | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<SubjectRowItem | null>(
    null
  );
  const [isPending, startTransition] = useTransition();

  const {
    search,
    setSearch,
    page,
    setPage,
    pageSize,
    setPageSize,
    paginatedItems,
    totalItems,
    totalPages,
  } = useClientPagination(subjects, {
    searchFilter: (sub, q) =>
      sub.code.toLowerCase().includes(q) ||
      sub.name.toLowerCase().includes(q) ||
      sub.kind.toLowerCase().includes(q) ||
      sub.group.toLowerCase().includes(q),
  });

  function openNew(): void {
    setEditing(null);
    setDialogOpen(true);
  }

  function openEdit(sub: SubjectRowItem): void {
    setEditing(sub);
    setDialogOpen(true);
  }

  function confirmStatusToggle(): void {
    if (!archiveTarget) return;
    const nextStatus =
      archiveTarget.status === "ACTIVE" ? "ARCHIVED" : "ACTIVE";
    startTransition(async () => {
      const res = await toggleSubjectStatusAction({
        id: archiveTarget.id,
        status: nextStatus,
      });
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      toast.success(
        nextStatus === "ACTIVE" ? "Mapel diaktifkan." : "Mapel diarsipkan."
      );
      setArchiveTarget(null);
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <ListSearchInput
          value={search}
          onChange={setSearch}
          placeholder="Cari kode, nama mapel, atau kelompok..."
          totalCount={totalItems}
        />
        <Button size="sm" onClick={openNew}>
          <Plus className="size-4" />
          <span>Tambah Mapel Master</span>
        </Button>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="divide-y divide-border p-0">
          {paginatedItems.length === 0 ? (
            <p className="px-4 py-10 text-center text-sm text-muted-foreground">
              Tidak ada mata pelajaran yang ditemukan.
            </p>
          ) : (
            paginatedItems.map((sub) => (
              <SubjectRowCard
                key={sub.id}
                subject={sub}
                onEdit={openEdit}
                onToggleArchive={setArchiveTarget}
              />
            ))
          )}
        </CardContent>
        <PaginationBar
          currentPage={page}
          pageSize={pageSize}
          totalItems={totalItems}
          totalPages={totalPages}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      </Card>

      <SubjectDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editing={editing}
      />

      <ConfirmDialog
        open={Boolean(archiveTarget)}
        onOpenChange={(open) => {
          if (!open) setArchiveTarget(null);
        }}
        title={
          archiveTarget?.status === "ACTIVE"
            ? "Arsipkan Mata Pelajaran?"
            : "Aktifkan Kembali Mata Pelajaran?"
        }
        description={
          archiveTarget
            ? `Status mapel "${archiveTarget.name}" (${archiveTarget.code}) akan diubah.`
            : ""
        }
        confirmLabel={
          archiveTarget?.status === "ACTIVE" ? "Arsipkan" : "Aktifkan"
        }
        isLoading={isPending}
        onConfirm={confirmStatusToggle}
      />
    </div>
  );
}
