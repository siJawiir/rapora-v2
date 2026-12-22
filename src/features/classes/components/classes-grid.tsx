"use client";

import { School } from "lucide-react";
import { useMemo, useState } from "react";
import { EmptyState } from "@/components/feedback/empty-state";
import { Card, CardContent } from "@/components/ui/card";
import { PaginationBar } from "@/components/ui/pagination-bar";
import { ClassDialog } from "@/features/classes/components/class-dialog";
import { ClassGroupCard } from "@/features/classes/components/class-group-card";
import { ClassesTableView } from "@/features/classes/components/classes-table-view";
import { ClassesToolbar } from "@/features/classes/components/classes-toolbar";
import type { ClassGroupCardItem } from "@/features/classes/schemas/class.schemas";
import { useClientPagination } from "@/hooks/use-client-pagination";
import { useUiPreferencesStore } from "@/stores/ui-preferences-store";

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
  const [selectedGradeId, setSelectedGradeId] = useState<string>("ALL");
  const viewMode = useUiPreferencesStore((s) => s.classesViewMode);
  const setViewMode = useUiPreferencesStore((s) => s.setClassesViewMode);

  const gradeFiltered = useMemo(() => {
    if (selectedGradeId === "ALL") return classGroups;
    return classGroups.filter((cg) => cg.gradeLevel.id === selectedGradeId);
  }, [classGroups, selectedGradeId]);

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
  } = useClientPagination(gradeFiltered, {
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
      <ClassesToolbar
        hasClasses={classGroups.length > 0}
        canManage={canManage}
        gradeLevels={gradeLevels}
        selectedGradeId={selectedGradeId}
        onSelectGrade={(gradeId) => {
          setSelectedGradeId(gradeId);
          setPage(1);
        }}
        search={search}
        onSearchChange={setSearch}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onOpenNew={openNew}
      />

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
                Tidak ada rombel yang cocok dengan filter atau pencarian Anda.
              </CardContent>
            </Card>
          ) : null}

          {paginatedItems.length > 0 && viewMode === "grid" ? (
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {paginatedItems.map((cg) => (
                <ClassGroupCard
                  key={cg.id}
                  classGroup={cg}
                  canManage={canManage}
                  onEdit={openEdit}
                />
              ))}
            </div>
          ) : null}

          {paginatedItems.length > 0 && viewMode === "table" ? (
            <ClassesTableView
              classGroups={paginatedItems}
              canManage={canManage}
              onEdit={openEdit}
            />
          ) : null}

          {totalItems > 0 && (
            <PaginationBar
              currentPage={page}
              pageSize={pageSize}
              totalItems={totalItems}
              totalPages={totalPages}
              pageSizeOptions={[9, 18, 36]}
              onPageChange={setPage}
              onPageSizeChange={setPageSize}
              className="overflow-hidden rounded-[28px] border border-border"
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
