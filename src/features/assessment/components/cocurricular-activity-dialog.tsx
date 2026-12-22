"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { FormDialogFooter } from "@/components/forms/form-dialog-footer";
import { BaseDialog } from "@/components/ui/base-dialog";
import {
  createCocurricularActivityAction,
  updateCocurricularActivityAction,
} from "@/features/assessment/actions/cocurricular.actions";
import { CocurricularIdentityFields } from "@/features/assessment/components/cocurricular-identity-fields";
import { CocurricularTargetFields } from "@/features/assessment/components/cocurricular-target-fields";
import {
  createCocurricularActivitySchema,
  type CocurricularFormValues,
} from "@/features/assessment/schemas/assessment.schemas";
import type {
  CocurricularActivityItem,
  CocurricularClassOption,
  ProfileDimensionOption,
} from "@/features/assessment/types/assessment.types";
import { useAppAction } from "@/hooks/use-app-action";

interface CocurricularActivityDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  termId: string;
  classGroups: CocurricularClassOption[];
  dimensions: ProfileDimensionOption[];
  isMadrasah: boolean;
  editing?: CocurricularActivityItem | null;
}

export function CocurricularActivityDialog({
  open,
  onOpenChange,
  termId,
  classGroups,
  dimensions,
  isMadrasah,
  editing = null,
}: CocurricularActivityDialogProps): React.JSX.Element {
  const isEditing = Boolean(editing);

  const methods = useForm<CocurricularFormValues>({
    resolver: zodResolver(createCocurricularActivitySchema),
    defaultValues: {
      termId,
      title: "",
      theme: "",
      form: isMadrasah ? "P5RA" : "CROSS_DISCIPLINARY",
      description: "",
      classGroupIds: classGroups.map((c) => c.id),
      dimensionCodes: dimensions.slice(0, 3).map((d) => d.code),
    },
  });

  useEffect(() => {
    if (!open) return;
    if (editing) {
      methods.reset({
        termId,
        title: editing.title,
        theme: editing.theme ?? "",
        form: editing.form,
        description: editing.description ?? "",
        classGroupIds: editing.classGroupIds,
        dimensionCodes: editing.dimensionCodes,
      });
      return;
    }
    methods.reset({
      termId,
      title: "",
      theme: "",
      form: isMadrasah ? "P5RA" : "CROSS_DISCIPLINARY",
      description: "",
      classGroupIds: classGroups.map((c) => c.id),
      dimensionCodes: dimensions.slice(0, 3).map((d) => d.code),
    });
  }, [open, editing, termId, isMadrasah, classGroups, dimensions, methods]);

  const createMutation = useAppAction({
    action: createCocurricularActivityAction,
    refreshRouter: true,
    successMessage: "Kegiatan kokurikuler berhasil dibuat.",
    onSuccess: () => {
      onOpenChange(false);
    },
  });

  const updateMutation = useAppAction({
    action: updateCocurricularActivityAction,
    refreshRouter: true,
    successMessage: "Kegiatan kokurikuler diperbarui.",
    onSuccess: () => {
      onOpenChange(false);
    },
  });

  const isPending = createMutation.isPending || updateMutation.isPending;

  function onSubmit(values: CocurricularFormValues): void {
    if (editing) {
      updateMutation.mutate({ ...values, id: editing.id });
      return;
    }
    createMutation.mutate(values);
  }

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title={
        isEditing ? "Edit Kegiatan Kokurikuler" : "Buat Kegiatan Kokurikuler"
      }
      description="Hubungkan kegiatan dengan rombel target serta Dimensi Profil Lulusan (atau P5RA) yang diamati."
      maxWidth="sm:max-w-4xl"
    >
      <FormProvider {...methods}>
        <form
          onSubmit={(e) => {
            void methods.handleSubmit(onSubmit)(e);
          }}
          className="space-y-4 pt-3"
        >
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <CocurricularIdentityFields />
            <CocurricularTargetFields
              classGroups={classGroups}
              dimensions={dimensions}
            />
          </div>

          <FormDialogFooter
            isSubmitting={isPending}
            submitLabel={isEditing ? "Simpan Perubahan" : "Buat Kegiatan"}
            onCancel={() => {
              onOpenChange(false);
            }}
          />
        </form>
      </FormProvider>
    </BaseDialog>
  );
}
