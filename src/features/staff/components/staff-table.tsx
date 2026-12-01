"use client";

import { Plus, Power, UserPlus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/portal/confirm-dialog";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { DataTableActionButton } from "@/components/ui/data-table-actions";
import { toggleStaffStatusAction } from "@/features/staff/actions/staff.actions";
import { getStaffColumns } from "@/features/staff/components/staff-columns";
import { StaffDialog } from "@/features/staff/components/staff-dialog";
import type { StaffTableRow } from "@/features/staff/schemas/staff.schemas";

interface StaffTableProps {
  rows: StaffTableRow[];
}

export function StaffTable({ rows }: StaffTableProps): React.JSX.Element {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<StaffTableRow | null>(null);
  const [statusTarget, setStatusTarget] = useState<StaffTableRow | null>(null);
  const [isPending, startTransition] = useTransition();

  const columns = useMemo(() => getStaffColumns(), []);

  function openNew(): void {
    setEditing(null);
    setDialogOpen(true);
  }

  function openEdit(row: StaffTableRow): void {
    setEditing(row);
    setDialogOpen(true);
  }

  function confirmStatusToggle(): void {
    if (!statusTarget) return;
    const nextStatus = statusTarget.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    startTransition(async () => {
      const res = await toggleStaffStatusAction({
        id: statusTarget.id,
        status: nextStatus,
      });
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      toast.success(
        nextStatus === "ACTIVE"
          ? "Staf diaktifkan kembali."
          : "Staf dinonaktifkan."
      );
      setStatusTarget(null);
      router.refresh();
    });
  }

  return (
    <>
      <DataTable
        columns={columns}
        data={rows}
        getRowId={(r) => r.id}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Cari nama, NIP, atau jabatan..."
        onEdit={openEdit}
        renderActions={(row) => (
          <DataTableActionButton
            icon={<Power className="size-4" />}
            label={
              row.status === "ACTIVE" ? "Nonaktifkan staf" : "Aktifkan staf"
            }
            variant={row.status === "ACTIVE" ? "delete" : "approve"}
            onClick={() => { setStatusTarget(row); }}
          />
        )}
        toolbarRight={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              render={<Link href="/app/settings/users" />}
            >
              <UserPlus className="size-4" />
              <span>Undang Akun</span>
            </Button>
            <Button size="sm" onClick={openNew}>
              <Plus className="size-4" />
              <span>Tambah Guru / Staf</span>
            </Button>
          </div>
        }
        emptyTitle="Belum ada data guru / staf"
        emptyDescription="Tambahkan pendidik dan tenaga kependidikan untuk memulai penugasan mengajar."
      />

      <StaffDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editing={editing}
      />

      <ConfirmDialog
        open={Boolean(statusTarget)}
        onOpenChange={(open) => {
          if (!open) setStatusTarget(null);
        }}
        title={
          statusTarget?.status === "ACTIVE"
            ? "Nonaktifkan Staf?"
            : "Aktifkan Kembali Staf?"
        }
        description={
          statusTarget
            ? `Status keaktifan ${statusTarget.fullName} akan diperbarui.`
            : ""
        }
        confirmLabel={
          statusTarget?.status === "ACTIVE" ? "Nonaktifkan" : "Aktifkan"
        }
        isLoading={isPending}
        onConfirm={confirmStatusToggle}
      />
    </>
  );
}
