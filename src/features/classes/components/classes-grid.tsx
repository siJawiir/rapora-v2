"use client";

import { Plus, School } from "lucide-react";
import { useState } from "react";
import { EmptyState } from "@/components/feedback/empty-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  ListSearchInput,
  PaginationBar,
} from "@/components/ui/pagination-bar";
import { ClassDialog } from "@/features/classes/components/class-dialog";
import { ClassGroupCard } from "@/features/classes/components/class-group-card";
import type { ClassGroupCardItem } from "@/features/classes/schemas/class.schemas";
import { useClientPagination } from "@/hooks/use-client-pagination";

interface ClassesGridProps {
  academicYearId: string;
  canManage: boolean;
  classGroups: ClassGroupCardItem[];
  gradeLevels: { id: string; name: string; phase: string }[];
  staffList: { id: string; fullName: string }[];
}

export function ClassesGrid({
  academicYearId,
  canManage,
  classGroups,
  gradeLevels,
  staffList,
}: ClassesGridProps): React.JSX.Element {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<ClassGroupCardItem | null>(null);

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
  } = useClientPagination(classGroups, {
    defaultPageSize: 9,
    searchFilter: (cg, q) =>
      cg.name.toLowerCase().includes(q) ||
      cg.gradeLevel.name.toLowerCase().includes(q) ||
      (cg.homeroomStaff?.fullName.toLowerCase().includes(q) ?? false),
  });

  function openNew(): void {
    setEditing(null);
    setDialogOpen(true);
  }

  function openEdit(cg: ClassGroupCardItem): void {
    setEditing(cg);
    setDialogOpen(true);
  }

  const emptyDescription = canManage
    ? "Buat rombel (mis. 1A, VII-B, TK-A) untuk tahun ajaran aktif dan tetapkan wali kelasnya."
    : "Belum ada rombongan belajar yang dibuat oleh Admin Sekolah atau Wakasek Kurikulum.";

  return (
    <div className="space-y-4">
      {(classGroups.length > 0 || canManage) && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {classGroups.length > 0 ? (
            <ListSearchInput
              value={search}
              onChange={setSearch}
              placeholder="Cari rombel, tingkat, atau wali kelas..."
              totalCount={totalItems}
            />
          ) : (
            <div />
          )}
          {canManage && (
            <Button size="sm" onClick={openNew}>
              <Plus className="size-4" />
              <span>Buat Rombel Baru</span>
            </Button>
          )}
        </div>
      )}

      {classGroups.length === 0 ? (
        <EmptyState
          icon={<School className="size-6" />}
          title="Belum ada rombongan belajar"
          description={emptyDescription}
          actionLabel={canManage ? "Buat Rombel Pertama" : undefined}
          onAction={canManage ? openNew : undefined}
        />
      ) : (
        <>
          {paginatedItems.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center text-sm text-muted-foreground">
                Tidak ada rombel yang cocok dengan pencarian Anda.
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {paginatedItems.map((cg) => (
                <ClassGroupCard
                  key={cg.id}
                  classGroup={cg}
                  canManage={canManage}
                  onEdit={openEdit}
                />
              ))}
            </div>
          )}

          {totalItems > 0 && (
            <PaginationBar
              currentPage={page}
              pageSize={pageSize}
              totalItems={totalItems}
              totalPages={totalPages}
              pageSizeOptions={[9, 18, 36]}
              onPageChange={setPage}
              onPageSizeChange={setPageSize}
              className="rounded-xl border border-border"
            />
          )}
        </>
      )}

      {canManage && (
        <ClassDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          academicYearId={academicYearId}
          editing={editing}
          gradeLevels={gradeLevels}
          staffList={staffList}
        />
      )}
    </div>
  );
}
