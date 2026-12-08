"use client";

import { Check } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { FormDialogFooter } from "@/components/forms/form-dialog-footer";
import { BaseDialog } from "@/components/ui/base-dialog";
import { Button } from "@/components/ui/button";
import { ListSearchInput } from "@/components/ui/pagination-bar";
import { Scrollable } from "@/components/ui/scrollable";
import { enrollStudentsAction } from "@/features/classes/actions/class-group.actions";
import { cn } from "@/lib/utils";

export interface AvailableStudentOption {
  id: string;
  fullName: string;
  nisn: string | null;
  gender: "L" | "P";
}

interface EnrollStudentsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  classGroupId: string;
  availableStudents: AvailableStudentOption[];
}

export function EnrollStudentsDialog({
  open,
  onOpenChange,
  classGroupId,
  availableStudents,
}: EnrollStudentsDialogProps): React.JSX.Element {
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
        (st.nisn?.toLowerCase().includes(q) ?? false)
    );
  }, [availableStudents, search]);

  function toggleStudent(studentId: string): void {
    setSelectedIds((prev) =>
      prev.includes(studentId)
        ? prev.filter((id) => id !== studentId)
        : [...prev, studentId]
    );
  }

  function selectAllVisible(): void {
    const visibleIds = filtered.map((s) => s.id);
    setSelectedIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
  }

  function handleEnroll(e: React.SyntheticEvent<HTMLFormElement>): void {
    e.preventDefault();
    if (selectedIds.length === 0) return;
    startTransition(async () => {
      const res = await enrollStudentsAction({
        classGroupId,
        studentIds: selectedIds,
      });
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      toast.success(`${selectedIds.length} siswa dimasukkan ke rombel.`);
      setSelectedIds([]);
      setSearch("");
      onOpenChange(false);
      router.refresh();
    });
  }

  const emptyText =
    availableStudents.length === 0
      ? "Semua siswa aktif sudah ditempatkan di rombel."
      : "Tidak ada siswa yang cocok dengan pencarian.";

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Tambahkan Siswa ke Rombel"
      description="Pilih siswa aktif yang belum ditempatkan pada tahun ajaran ini."
      size="md"
    >
      <form onSubmit={handleEnroll} className="space-y-3 pt-4">
        <ListSearchInput
          value={search}
          onChange={setSearch}
          placeholder="Cari nama siswa atau NISN..."
          className="[&>div]:w-full sm:[&>div]:w-full"
        />

        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span className="tabular-nums">
            {selectedIds.length} dipilih dari {availableStudents.length} tersedia
          </span>
          <div className="flex items-center gap-1">
            {filtered.length > 0 && (
              <Button type="button" size="sm" variant="ghost" className="h-7 px-2 text-xs text-primary" onClick={selectAllVisible}>
                Pilih Tampil ({filtered.length})
              </Button>
            )}
            {selectedIds.length > 0 && (
              <Button type="button" size="sm" variant="ghost" className="h-7 px-2 text-xs" onClick={() => { setSelectedIds([]); }}>
                Bersihkan
              </Button>
            )}
          </div>
        </div>

        <Scrollable className="max-h-72 rounded-lg border border-border">
          <div className="divide-y divide-border">
            {filtered.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-muted-foreground">
                {emptyText}
              </p>
            ) : (
              filtered.map((st) => {
                const checked = selectedIds.includes(st.id);
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => { toggleStudent(st.id); }}
                    className={cn(
                      "flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left transition-colors hover:bg-muted/40",
                      checked && "bg-primary/6 hover:bg-primary/8"
                    )}
                  >
                    <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
                      {st.fullName}
                    </span>
                    <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                      {st.gender} · {st.nisn ?? "-"}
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

        <FormDialogFooter
          isSubmitting={isPending}
          submitLabel={`Masukkan ${selectedIds.length} Siswa`}
          onCancel={() => { onOpenChange(false); }}
        />
      </form>
    </BaseDialog>
  );
}
