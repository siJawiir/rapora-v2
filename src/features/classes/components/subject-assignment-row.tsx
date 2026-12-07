"use client";

import { X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { InputOption, type OptionItem } from "@/components/ui/input-option";
import {
  deleteTeachingAssignmentAction,
  upsertTeachingAssignmentAction,
} from "@/features/classes/actions/class-assignment.actions";

export interface MappedSubjectRow {
  subjectId: string;
  code: string;
  name: string;
  isHomeroomDefault: boolean;
  assignmentId: string | null;
  staffId: string | null;
  staffName: string | null;
}

interface SubjectAssignmentRowProps {
  classGroupId: string;
  row: MappedSubjectRow;
  canManage: boolean;
  staffOptions: OptionItem[];
}

export function SubjectAssignmentRow({
  classGroupId,
  row,
  canManage,
  staffOptions,
}: SubjectAssignmentRowProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleSelectTeacher(staffId: string): void {
    if (!staffId || staffId === row.staffId) return;
    startTransition(async () => {
      const res = await upsertTeachingAssignmentAction({
        classGroupId,
        subjectId: row.subjectId,
        staffId,
      });
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      toast.success(`Guru pengampu ${row.name} disimpan.`);
      router.refresh();
    });
  }

  function handleClear(): void {
    if (!row.assignmentId) return;
    const assignmentId = row.assignmentId;
    startTransition(async () => {
      const res = await deleteTeachingAssignmentAction({
        id: assignmentId,
        classGroupId,
      });
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      toast.success(`Penugasan ${row.name} dikosongkan.`);
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col gap-2.5 px-4 py-3 transition-colors hover:bg-muted/25 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="outline">{row.code}</Badge>
          <span className="text-sm font-medium text-foreground">{row.name}</span>
          {row.isHomeroomDefault && (
            <Badge variant="secondary">Default Wali</Badge>
          )}
        </div>
      </div>

      {canManage ? (
        <div className="flex w-full shrink-0 items-center gap-1.5 sm:w-72">
          <div className="min-w-0 flex-1">
            <InputOption
              size="sm"
              value={row.staffId ?? ""}
              onValueChange={handleSelectTeacher}
              options={staffOptions}
              loading={isPending}
              disabled={isPending}
              searchable={staffOptions.length > 6}
              searchPlaceholder="Cari nama guru..."
              placeholder="Pilih guru pengampu..."
              className="text-sm"
            />
          </div>
          {row.assignmentId && (
            <Button
              type="button"
              size="icon-sm"
              variant="ghost"
              aria-label={`Kosongkan pengampu ${row.name}`}
              disabled={isPending}
              onClick={handleClear}
            >
              <X className="size-3.5 text-muted-foreground hover:text-destructive" />
            </Button>
          )}
        </div>
      ) : (
        <span className="text-sm font-medium text-muted-foreground">
          {row.staffName ?? "— Belum ditetapkan"}
        </span>
      )}
    </div>
  );
}
