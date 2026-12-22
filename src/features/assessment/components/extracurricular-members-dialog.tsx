"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo } from "react";
import { Controller, FormProvider, useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { FormDialogFooter } from "@/components/forms/form-dialog-footer";
import {
  MultiSelectChecklist,
  type ChecklistItem,
} from "@/components/shared/multi-select-checklist";
import { BaseDialog } from "@/components/ui/base-dialog";
import { addExtracurricularMembersAction } from "@/features/assessment/actions/extracurricular.actions";
import type { ExtracurricularAvailableStudent } from "@/features/assessment/types/assessment.types";
import { useAppAction } from "@/hooks/use-app-action";

interface ExtracurricularMembersDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  extracurricularId: string;
  academicYearId: string;
  availableStudents: ExtracurricularAvailableStudent[];
}

const membersFormSchema = z.object({
  studentIds: z.array(z.uuid()).min(1, "Pilih minimal satu siswa."),
});

type MembersFormValues = z.infer<typeof membersFormSchema>;

export function ExtracurricularMembersDialog({
  open,
  onOpenChange,
  extracurricularId,
  academicYearId,
  availableStudents,
}: ExtracurricularMembersDialogProps): React.JSX.Element {
  const methods = useForm<MembersFormValues>({
    resolver: zodResolver(membersFormSchema),
    defaultValues: { studentIds: [] },
  });

  useEffect(() => {
    if (!open) return;
    methods.reset({ studentIds: [] });
  }, [open, methods]);

  const selectedIds = useWatch({
    control: methods.control,
    name: "studentIds",
    defaultValue: [],
  });

  const checklistItems = useMemo<ChecklistItem[]>(
    () =>
      availableStudents.map((st) => ({
        id: st.studentId,
        label: st.fullName,
        description: [st.classGroupName, st.nis ? `NIS ${st.nis}` : null]
          .filter(Boolean)
          .join(" · "),
      })),
    [availableStudents]
  );

  const addMembers = useAppAction({
    action: addExtracurricularMembersAction,
    refreshRouter: true,
    successMessage: (_data, input) =>
      `${input.studentIds.length} anggota ditambahkan.`,
    onSuccess: () => {
      methods.reset({ studentIds: [] });
      onOpenChange(false);
    },
  });

  function onSubmit(values: MembersFormValues): void {
    addMembers.mutate({
      extracurricularId,
      academicYearId,
      studentIds: values.studentIds,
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
      <FormProvider {...methods}>
        <form
          onSubmit={(e) => void methods.handleSubmit(onSubmit)(e)}
          className="space-y-3 pt-4"
        >
          <Controller
            name="studentIds"
            control={methods.control}
            render={({ field, fieldState }) => (
              <div className="space-y-1.5">
                <MultiSelectChecklist
                  items={checklistItems}
                  selectedIds={field.value}
                  onChange={field.onChange}
                  searchPlaceholder="Cari nama, NIS, atau rombel..."
                  emptyText="Tidak ada siswa tersedia untuk ditambahkan."
                />
                {fieldState.error?.message ? (
                  <p className="text-[11px] font-medium text-destructive">
                    {fieldState.error.message}
                  </p>
                ) : null}
              </div>
            )}
          />
          <FormDialogFooter
            isSubmitting={addMembers.isPending}
            submitLabel={`Tambah (${selectedIds.length})`}
            onCancel={() => {
              onOpenChange(false);
            }}
          />
        </form>
      </FormProvider>
    </BaseDialog>
  );
}
