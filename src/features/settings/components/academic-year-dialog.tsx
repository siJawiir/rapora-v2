"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarRange } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormDialogFooter } from "@/components/forms/form-dialog-footer";
import { FormGroup } from "@/components/forms/form-group";
import { FormInput } from "@/components/forms/form-input";
import { FormInputOption } from "@/components/forms/form-input-option";
import { FormSwitch } from "@/components/forms/form-switch";
import { BaseDialog } from "@/components/ui/base-dialog";
import { createAcademicYearAction } from "@/features/settings/actions/academic-year.actions";
import {
  createAcademicYearSchema,
  type CreateAcademicYearInput,
} from "@/features/settings/schemas/settings.schemas";

const CURRICULUM_OPTIONS = [
  { value: "KURIKULUM_NASIONAL", label: "Kurikulum Nasional (Merdeka / 2025)" },
  { value: "KURIKULUM_2013", label: "Kurikulum 2013 (K-13)" },
  { value: "CUSTOM", label: "Kustom Yayasan / Sekolah" },
];

interface AcademicYearDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AcademicYearDialog({
  open,
  onOpenChange,
}: AcademicYearDialogProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const methods = useForm<CreateAcademicYearInput>({
    resolver: zodResolver(createAcademicYearSchema),
    defaultValues: {
      name: "2027/2028",
      curriculumType: "KURIKULUM_NASIONAL",
      activateNow: true,
    },
  });

  function onSubmit(values: CreateAcademicYearInput): void {
    startTransition(async () => {
      const res = await createAcademicYearAction(values);
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      if (res.validationErrors) {
        toast.error("Format tahun ajaran harus YYYY/YYYY, mis. 2027/2028.");
        return;
      }
      toast.success(
        `Tahun ajaran ${values.name} beserta Semester Ganjil & Genap dibuat.`
      );
      onOpenChange(false);
      router.refresh();
    });
  }

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Buat Tahun Ajaran Baru"
      description="Otomatis membuat Semester Ganjil dan Semester Genap untuk tahun ajaran baru."
      size="md"
    >
      <FormProvider {...methods}>
        <form
          onSubmit={(e) => void methods.handleSubmit(onSubmit)(e)}
          className="space-y-4 pt-4"
        >
          <FormGroup label="Konfigurasi Periode &amp; Kurikulum">
            <FormInput<CreateAcademicYearInput>
              name="name"
              label="Nama Tahun Ajaran"
              placeholder="2027/2028"
              leftIcon={<CalendarRange className="size-4" />}
              helperText="Gunakan format YYYY/YYYY."
              required
            />
            <FormInputOption<CreateAcademicYearInput>
              name="curriculumType"
              label="Kurikulum Tahun Ajaran"
              options={CURRICULUM_OPTIONS}
              required
            />
            <FormSwitch<CreateAcademicYearInput>
              name="activateNow"
              label="Aktifkan langsung sekarang"
              description="Menonaktifkan periode berjalan lainnya dan mengaktifkan Semester Ganjil."
              containerClassName="sm:col-span-2"
            />
          </FormGroup>

          <FormDialogFooter
            isSubmitting={isPending}
            submitLabel="Buat Tahun Ajaran"
            onCancel={() => { onOpenChange(false); }}
          />
        </form>
      </FormProvider>
    </BaseDialog>
  );
}
