"use client";

import { Eye, Plus, UserPlus } from "lucide-react";
import Link from "next/link";
import { parseAsInteger, parseAsString, useQueryStates } from "nuqs";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { DataTableActionButton } from "@/components/ui/data-table-actions";
import {
  FilterChipGroup,
  type FilterChipOption,
} from "@/components/ui/filter-chip-group";
import { getStudentColumns } from "@/features/students/components/student-columns";
import { StudentDialog } from "@/features/students/components/student-dialog";
import type {
  StudentStatusCounts,
  StudentStatusFilter,
} from "@/features/students/repositories/student.repository";
import type { StudentTableRow } from "@/features/students/schemas/student.schemas";
import { useDebouncedValue } from "@/hooks/use-debounced-value";

interface StudentsTableProps {
  rows: StudentTableRow[];
  totalItems: number;
  totalPages: number;
  page: number;
  pageSize: number;
  statusCounts: StudentStatusCounts;
  canManage: boolean;
  canManageUsers: boolean;
}

const VALID_STATUSES = new Set<StudentStatusFilter>([
  "ALL",
  "ACTIVE",
  "GRADUATED",
  "TRANSFERRED_OUT",
]);

export function StudentsTable({
  rows,
  totalItems,
  totalPages,
  page,
  pageSize,
  statusCounts,
  canManage,
  canManageUsers,
}: StudentsTableProps): React.JSX.Element {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<StudentTableRow | null>(null);

  const [query, setQuery] = useQueryStates(
    {
      q: parseAsString.withDefault(""),
      status: parseAsString.withDefault("ALL"),
      page: parseAsInteger.withDefault(1),
      pageSize: parseAsInteger.withDefault(15),
    },
    { shallow: false }
  );

  const [searchInput, setSearchInput] = useState(query.q);
  const debouncedSearch = useDebouncedValue(searchInput, 300);

  useEffect(() => {
    if (debouncedSearch !== query.q) {
      void setQuery({ q: debouncedSearch || null, page: 1 });
    }
  }, [debouncedSearch, query.q, setQuery]);

  const activeStatus: StudentStatusFilter = VALID_STATUSES.has(
    query.status as StudentStatusFilter
  )
    ? (query.status as StudentStatusFilter)
    : "ALL";

  const statusOptions = useMemo<FilterChipOption<StudentStatusFilter>[]>(
    () => [
      { value: "ALL", label: "Semua", count: statusCounts.ALL },
      { value: "ACTIVE", label: "Aktif", count: statusCounts.ACTIVE },
      { value: "GRADUATED", label: "Lulus", count: statusCounts.GRADUATED },
      {
        value: "TRANSFERRED_OUT",
        label: "Mutasi",
        count: statusCounts.TRANSFERRED_OUT,
      },
    ],
    [statusCounts]
  );

  const columns = useMemo(() => getStudentColumns(), []);

  function openNew(): void {
    setEditing(null);
    setDialogOpen(true);
  }

  function openEdit(row: StudentTableRow): void {
    setEditing(row);
    setDialogOpen(true);
  }

  const toolbarActions =
    canManage || canManageUsers ? (
      <div className="flex flex-wrap items-center gap-2">
        {canManageUsers && (
          <Button
            variant="outline"
            size="sm"
            render={<Link href="/app/settings/users" />}
          >
            <UserPlus className="size-4" />
            <span>Undang Siswa / Wali</span>
          </Button>
        )}
        {canManage && (
          <Button size="sm" onClick={openNew}>
            <Plus className="size-4" />
            <span>Tambah Siswa</span>
          </Button>
        )}
      </div>
    ) : undefined;

  const emptyDescription = canManage
    ? "Tambahkan siswa baru atau undang calon siswa melalui modul SPMB."
    : "Belum ada data siswa terdaftar di sekolah ini.";

  return (
    <div className="space-y-3">
      <FilterChipGroup
        options={statusOptions}
        value={activeStatus}
        ariaLabel="Filter status siswa"
        onValueChange={(nextStatus) => {
          void setQuery({
            status: nextStatus === "ALL" ? null : nextStatus,
            page: 1,
          });
        }}
      />

      <DataTable
        columns={columns}
        data={rows}
        getRowId={(r) => r.id}
        searchValue={searchInput}
        onSearchChange={setSearchInput}
        searchPlaceholder="Cari nama siswa, NIS, NISN, atau wali..."
        pageSizeOptions={[15, 30, 50]}
        serverPagination={{
          page,
          pageSize,
          totalItems,
          totalPages,
          onPageChange: (nextPage) => {
            void setQuery({ page: nextPage });
          },
          onPageSizeChange: (nextSize) => {
            void setQuery({ pageSize: nextSize, page: 1 });
          },
        }}
        onEdit={canManage ? openEdit : undefined}
        renderActions={(row) => (
          <DataTableActionButton
            icon={<Eye className="size-4" />}
            label="Lihat detail & wali"
            variant="view"
            href={`/app/students/${row.id}`}
          />
        )}
        toolbarRight={toolbarActions}
        emptyTitle="Belum ada data siswa"
        emptyDescription={emptyDescription}
      />

      {canManage && (
        <StudentDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          editing={editing}
        />
      )}
    </div>
  );
}
