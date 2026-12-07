"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/portal/confirm-dialog";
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
  canManage: boolean;
  homeroomStaffName: string | null;
  assignments: AssignmentInput[];
  subjects: MasterSubjectOption[];
  staffList: { id: string; fullName: string }[];
}

export function ClassAssignmentsTab({
  classGroupId,
  canManage,
  homeroomStaffName,
  assignments,
  subjects,
  staffList,
}: ClassAssignmentsTabProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [statusFilter, setStatusFilter] =
    useState<AssignmentStatusFilter>("ALL");
  const [homeroomConfirmOpen, setHomeroomConfirmOpen] = useState(false);

  const staffOptions: OptionItem[] = useMemo(
    () => staffList.map((st) => ({ value: st.id, label: st.fullName })),
    [staffList]
  );

  const mappedRows = useMemo(
    () => buildMappedSubjectRows(subjects, assignments),
    [subjects, assignments]
  );

  const statusFiltered = useMemo(() => {
    if (statusFilter === "ASSIGNED") {
      return mappedRows.filter((r) => r.assignmentId !== null);
    }
    if (statusFilter === "UNASSIGNED") {
      return mappedRows.filter((r) => r.assignmentId === null);
    }
    return mappedRows;
  }, [mappedRows, statusFilter]);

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
  } = useClientPagination(statusFiltered, {
    searchFilter: (row, q) =>
      row.name.toLowerCase().includes(q) ||
      row.code.toLowerCase().includes(q) ||
      (row.staffName?.toLowerCase().includes(q) ?? false),
  });

  const defaultHomeroomIds = useMemo(
    () => getDefaultHomeroomSubjectIds(subjects),
    [subjects]
  );

  function handleBulkHomeroom(): void {
    startTransition(async () => {
      const res = await assignHomeroomSubjectsAction({
        classGroupId,
        subjectIds: defaultHomeroomIds,
      });
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      toast.success(
        `${defaultHomeroomIds.length} mapel default ditugaskan ke wali kelas ${homeroomStaffName ?? ""}.`
      );
      setHomeroomConfirmOpen(false);
      router.refresh();
    });
  }

  return (
    <>
      <Card className="overflow-hidden">
        <ClassAssignmentsToolbar
          search={search}
          onSearchChange={setSearch}
          totalItems={totalItems}
          statusFilter={statusFilter}
          onStatusFilterChange={(next) => {
            setStatusFilter(next);
            setPage(1);
          }}
          canManage={canManage}
          homeroomStaffName={homeroomStaffName}
          defaultHomeroomCount={defaultHomeroomIds.length}
          disabled={isPending}
          onOpenHomeroomConfirm={() => {
            setHomeroomConfirmOpen(true);
          }}
        />

        <CardContent className="divide-y divide-border/70 p-0">
          {paginatedItems.length === 0 ? (
            <p className="px-4 py-10 text-center text-sm text-muted-foreground">
              Tidak ada mata pelajaran yang cocok dengan filter atau pencarian.
            </p>
          ) : (
            paginatedItems.map((row) => (
              <SubjectAssignmentRow
                key={row.subjectId}
                classGroupId={classGroupId}
                row={row}
                canManage={canManage}
                staffOptions={staffOptions}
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

      {canManage && (
        <ConfirmDialog
          open={homeroomConfirmOpen}
          onOpenChange={setHomeroomConfirmOpen}
          title="Tugaskan Mapel Default ke Wali Kelas?"
          description={`${defaultHomeroomIds.length} mata pelajaran default akan otomatis diampu oleh ${homeroomStaffName ?? "Wali Kelas"} pada rombel ini.`}
          confirmLabel="Terapkan Sekarang"
          isLoading={isPending}
          onConfirm={handleBulkHomeroom}
        />
      )}
    </>
  );
}
