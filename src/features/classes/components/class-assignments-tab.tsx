"use client";

import { BookOpenCheck, ExternalLink } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { EmptyState } from "@/components/feedback/empty-state";
import { ConfirmDialog } from "@/components/portal/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { OptionItem } from "@/components/ui/input-option";
import { PaginationBar } from "@/components/ui/pagination-bar";
import { assignHomeroomSubjectsAction } from "@/features/classes/actions/class-assignment.actions";
import {
  ClassAssignmentsToolbar,
  type AssignmentStatusFilter,
} from "@/features/classes/components/class-assignments-toolbar";
import { SubjectAssignmentRow } from "@/features/classes/components/subject-assignment-row";
import {
  getDefaultHomeroomSubjectIds,
  type MasterSubjectOption,
} from "@/features/classes/utils/homeroom-helper";
import {
  buildMappedSubjectRows,
  type AssignmentInput,
} from "@/features/classes/utils/subject-mapping";
import { useClientPagination } from "@/hooks/use-client-pagination";

interface ClassAssignmentsTabProps {
  classGroupId: string;
  gradeLevelName: string;
  canManage: boolean;
  homeroomStaffName: string | null;
  assignments: AssignmentInput[];
  subjects: MasterSubjectOption[];
  staffList: { id: string; fullName: string }[];
}

function filterByStatus<T extends { assignmentId: string | null }>(
  rows: readonly T[],
  statusFilter: AssignmentStatusFilter
): T[] {
  if (statusFilter === "ASSIGNED") return rows.filter((r) => r.assignmentId !== null);
  if (statusFilter === "UNASSIGNED") return rows.filter((r) => r.assignmentId === null);
  return [...rows];
}

export function ClassAssignmentsTab({
  classGroupId,
  gradeLevelName,
  canManage,
  homeroomStaffName,
  assignments,
  subjects,
  staffList,
}: ClassAssignmentsTabProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [statusFilter, setStatusFilter] = useState<AssignmentStatusFilter>("ALL");
  const [homeroomConfirmOpen, setHomeroomConfirmOpen] = useState(false);

  const staffOptions: OptionItem[] = useMemo(
    () => staffList.map((st) => ({ value: st.id, label: st.fullName })),
    [staffList]
  );
  const mappedRows = useMemo(
    () => buildMappedSubjectRows(subjects, assignments),
    [subjects, assignments]
  );
  const statusFiltered = useMemo(
    () => filterByStatus(mappedRows, statusFilter),
    [mappedRows, statusFilter]
  );

  const { search, setSearch, page, setPage, pageSize, setPageSize, paginatedItems, totalItems, totalPages } =
    useClientPagination(statusFiltered, {
      searchFilter: (row, q) =>
        row.name.toLowerCase().includes(q) ||
        row.code.toLowerCase().includes(q) ||
        (row.staffName?.toLowerCase().includes(q) ?? false),
    });

  const defaultHomeroomIds = useMemo(() => getDefaultHomeroomSubjectIds(subjects), [subjects]);

  function handleBulkHomeroom(): void {
    startTransition(async () => {
      const res = await assignHomeroomSubjectsAction({ classGroupId, subjectIds: defaultHomeroomIds });
      if (res.serverError) { toast.error(res.serverError); return; }
      toast.success(`${defaultHomeroomIds.length} mapel default ditugaskan ke wali kelas ${homeroomStaffName ?? ""}.`);
      setHomeroomConfirmOpen(false);
      router.refresh();
    });
  }

  if (subjects.length === 0) {
    return (
      <EmptyState
        icon={<BookOpenCheck className="size-6" />}
        title={`Struktur mapel ${gradeLevelName} belum diatur`}
        description={`Daftar mata pelajaran rombel ini mewarisi Struktur Tingkat ${gradeLevelName}. Atur mapel tingkat terlebih dahulu agar bisa memilih guru pengampu.`}
        action={canManage ? <Button size="sm" render={<Link href="/app/settings/curriculum" />}><span>Atur Struktur Tingkat</span><ExternalLink className="size-3.5" /></Button> : undefined}
      />
    );
  }

  return (
    <>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-muted/30 px-3.5 py-2.5 text-xs">
        <p className="text-muted-foreground">
          Daftar mapel otomatis mengikuti <strong className="font-semibold text-foreground">Struktur Tingkat {gradeLevelName}</strong>. Pilih guru pengampu untuk rombel ini.
        </p>
        {canManage ? <Button size="xs" variant="outline" render={<Link href="/app/settings/curriculum" />}><span>Kelola Struktur Tingkat</span><ExternalLink className="size-3" /></Button> : null}
      </div>

      <Card className="overflow-hidden">
        <ClassAssignmentsToolbar
          search={search}
          onSearchChange={setSearch}
          totalItems={totalItems}
          statusFilter={statusFilter}
          onStatusFilterChange={(next) => { setStatusFilter(next); setPage(1); }}
          canManage={canManage}
          homeroomStaffName={homeroomStaffName}
          defaultHomeroomCount={defaultHomeroomIds.length}
          disabled={isPending}
          onOpenHomeroomConfirm={() => { setHomeroomConfirmOpen(true); }}
        />

        <CardContent className="divide-y divide-border/70 p-0">
          {paginatedItems.length === 0 ? (
            <p className="px-4 py-10 text-center text-sm text-muted-foreground">
              Tidak ada mata pelajaran yang cocok dengan filter atau pencarian.
            </p>
          ) : (
            paginatedItems.map((row) => (
              <SubjectAssignmentRow key={row.subjectId} classGroupId={classGroupId} row={row} canManage={canManage} staffOptions={staffOptions} />
            ))
          )}
        </CardContent>

        <PaginationBar currentPage={page} pageSize={pageSize} totalItems={totalItems} totalPages={totalPages} onPageChange={setPage} onPageSizeChange={setPageSize} />
      </Card>

      {canManage ? (
        <ConfirmDialog
          open={homeroomConfirmOpen}
          onOpenChange={setHomeroomConfirmOpen}
          title="Tugaskan Mapel Default ke Wali Kelas?"
          description={`${defaultHomeroomIds.length} mata pelajaran default akan otomatis diampu oleh ${homeroomStaffName ?? "Wali Kelas"} pada rombel ini.`}
          confirmLabel="Terapkan Sekarang"
          isLoading={isPending}
          onConfirm={handleBulkHomeroom}
        />
      ) : null}
    </>
  );
}
