"use client";

import { Check } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { FormDialogFooter } from "@/components/forms/form-dialog-footer";
import { BaseDialog } from "@/components/ui/base-dialog";
import { ListSearchInput } from "@/components/ui/pagination-bar";
import { Scrollable } from "@/components/ui/scrollable";
import { addExtracurricularMembersAction } from "@/features/assessment/actions/extracurricular.actions";
import type { ExtracurricularAvailableStudent } from "@/features/assessment/types/assessment.types";
import { cn } from "@/lib/utils";

interface ExtracurricularMembersDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  extracurricularId: string;
  academicYearId: string;
  availableStudents: ExtracurricularAvailableStudent[];
}

export function ExtracurricularMembersDialog({
  open,
  onOpenChange,
  extracurricularId,
  academicYearId,
  availableStudents,
}: ExtracurricularMembersDialogProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return availableStudents;
    return availableStudents.filter(
      (st) =>
        st.fullName.toLowerCase().includes(q) ||
        (st.nis?.toLowerCase().includes(q) ?? false) ||
        (st.classGroupName?.toLowerCase().includes(q) ?? false)
    );
  }, [availableStudents, search]);

  function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>): void {
    e.preventDefault();
    if (selectedIds.length === 0) return;
    startTransition(async () => {
      const res = await addExtracurricularMembersAction({
        extracurricularId,
        academicYearId,
        studentIds: selectedIds,
      });
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      toast.success(`${selectedIds.length} anggota ditambahkan.`);
      setSelectedIds([]);
      setSearch("");
      onOpenChange(false);
      router.refresh();
    });
  }

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Tambahkan Anggota Ekskul"
      description="Pilih siswa aktif untuk didaftarkan pada tahun ajaran berjalan."
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-3 pt-4">
        <ListSearchInput
          value={search}
          onChange={setSearch}
          placeholder="Cari nama, NIS, atau rombel..."
          className="[&>div]:w-full sm:[&>div]:w-full"
        />
        <Scrollable className="max-h-72 rounded-lg border border-border">
          <div className="divide-y divide-border">
            {filtered.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-muted-foreground">
                Tidak ada siswa tersedia untuk ditambahkan.
              </p>
            ) : (
              filtered.map((st) => {
                const checked = selectedIds.includes(st.studentId);
                return (
                  <button
                    key={st.studentId}
                    type="button"
                    onClick={() => {
                      setSelectedIds((prev) =>
                        prev.includes(st.studentId)
                          ? prev.filter((id) => id !== st.studentId)
                          : [...prev, st.studentId]
                      );
                    }}
                    className={cn(
                      "flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left transition-colors hover:bg-muted/40",
                      checked && "bg-primary/6 hover:bg-primary/8"
                    )}
                  >
                    <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
                      {st.fullName}
                    </span>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {st.classGroupName ?? "-"}
                    </span>
                    {checked ? (
                      <Check className="size-4 shrink-0 text-primary" />
                    ) : (
                      <span className="size-4 shrink-0 rounded-sm border border-border" />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </Scrollable>
        <FormDialogFooter isSubmitting={isPending} submitLabel={`Tambah (${selectedIds.length})`} onCancel={() => { onOpenChange(false); }} />
      </form>
    </BaseDialog>
  );
}
