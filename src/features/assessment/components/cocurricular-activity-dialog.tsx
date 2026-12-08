"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect, useTransition } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormDialogFooter } from "@/components/forms/form-dialog-footer";
import { BaseDialog } from "@/components/ui/base-dialog";
import { createCocurricularActivityAction } from "@/features/assessment/actions/cocurricular.actions";
import { CocurricularIdentityFields } from "@/features/assessment/components/cocurricular-identity-fields";
import { CocurricularTargetFields } from "@/features/assessment/components/cocurricular-target-fields";
import {
  createCocurricularActivitySchema,
  type CocurricularFormValues,
} from "@/features/assessment/schemas/assessment.schemas";
import type {
  CocurricularClassOption,
  ProfileDimensionOption,
} from "@/features/assessment/types/assessment.types";

interface CocurricularActivityDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  termId: string;
  classGroups: CocurricularClassOption[];
  dimensions: ProfileDimensionOption[];
  isMadrasah: boolean;
}

export function CocurricularActivityDialog({
  open,
  onOpenChange,
  termId,
  classGroups,
  dimensions,
  isMadrasah,
}: CocurricularActivityDialogProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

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
    methods.reset({
      termId,
      title: "",
      theme: "",
      form: isMadrasah ? "P5RA" : "CROSS_DISCIPLINARY",
      description: "",
      classGroupIds: classGroups.map((c) => c.id),
      dimensionCodes: dimensions.slice(0, 3).map((d) => d.code),
    });
  }, [open, termId, isMadrasah, classGroups, dimensions, methods]);

  function onSubmit(values: CocurricularFormValues): void {
    startTransition(async () => {
      const res = await createCocurricularActivityAction(values);
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      if (res.validationErrors) {
        toast.error("Periksa kembali data kegiatan kokurikuler.");
        return;
      }
      toast.success("Kegiatan kokurikuler berhasil dibuat.");
      onOpenChange(false);
      router.refresh();
    });
  }

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Buat Kegiatan Kokurikuler"
      description="Hubungkan kegiatan dengan rombel target serta Dimensi Profil Lulusan (atau P5RA) yang diamati."
      maxWidth="sm:max-w-4xl"
    >
      <FormProvider {...methods}>
        <form
          onSubmit={(e) => { void methods.handleSubmit(onSubmit)(e); }}
          className="space-y-4 pt-3"
        >
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <CocurricularIdentityFields />
            <CocurricularTargetFields classGroups={classGroups} dimensions={dimensions} />
          </div>

          <FormDialogFooter
            isSubmitting={isPending}
            submitLabel="Buat Kegiatan"
            onCancel={() => { onOpenChange(false); }}
          />
        </form>
      </FormProvider>
    </BaseDialog>
  );
}
