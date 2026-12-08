"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Award, CalendarClock, UserCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useTransition } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormDialogFooter } from "@/components/forms/form-dialog-footer";
import { FormGroup } from "@/components/forms/form-group";
import { FormInput } from "@/components/forms/form-input";
import { FormInputOption } from "@/components/forms/form-input-option";
import { FormSwitch } from "@/components/forms/form-switch";
import { FormTextarea } from "@/components/forms/form-textarea";
import { BaseDialog } from "@/components/ui/base-dialog";
import { upsertExtracurricularAction } from "@/features/assessment/actions/extracurricular.actions";
import {
  extracurricularFormSchema,
  type ExtracurricularFormValues,
} from "@/features/assessment/schemas/assessment.schemas";
import type { ExtracurricularOption } from "@/features/assessment/types/assessment.types";

interface ExtracurricularDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  staffList: { id: string; fullName: string }[];
  editing: ExtracurricularOption | null;
}

export function ExtracurricularDialog({
  open,
  onOpenChange,
  staffList,
  editing,
}: ExtracurricularDialogProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const staffOptions = [
    { value: "", label: "Belum ada pembina internal" },
    ...staffList.map((s) => ({ value: s.id, label: s.fullName })),
  ];

  const methods = useForm<ExtracurricularFormValues>({
    resolver: zodResolver(extracurricularFormSchema),
    defaultValues: {
      id: editing?.id,
      name: editing?.name ?? "",
      description: editing?.description ?? "",
      isMandatory: editing?.isMandatory ?? false,
      coachStaffId: editing?.coachStaffId ?? "",
      externalCoachName: editing?.externalCoachName ?? "",
      schedule: editing?.schedule ?? "",
    },
  });

  useEffect(() => {
    if (!open) return;
    methods.reset({
      id: editing?.id,
      name: editing?.name ?? "",
      description: editing?.description ?? "",
      isMandatory: editing?.isMandatory ?? false,
      coachStaffId: editing?.coachStaffId ?? "",
      externalCoachName: editing?.externalCoachName ?? "",
      schedule: editing?.schedule ?? "",
    });
  }, [open, editing, methods]);

  function onSubmit(values: ExtracurricularFormValues): void {
    startTransition(async () => {
      const res = await upsertExtracurricularAction(values);
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      if (res.validationErrors) {
        toast.error("Periksa kembali data ekstrakurikuler.");
        return;
      }
      toast.success(editing ? "Ekskul diperbarui." : "Ekskul baru dibuat.");
      onOpenChange(false);
      router.refresh();
    });
  }

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title={editing ? "Edit Ekstrakurikuler" : "Buat Ekstrakurikuler"}
      description="Tambahkan kegiatan pengembangan diri seperti Pramuka, Futsal, Tahfidz, atau Robotik."
      size="lg"
    >
      <FormProvider {...methods}>
        <form
          onSubmit={(e) => { void methods.handleSubmit(onSubmit)(e); }}
          className="space-y-4 pt-3"
        >
          <FormGroup label="Informasi Ekstrakurikuler">
            <FormInput<ExtracurricularFormValues>
              name="name"
              label="Nama Ekstrakurikuler"
              placeholder="Contoh: Pramuka / Futsal / Paduan Suara"
              leftIcon={<Award className="size-4" />}
              containerClassName="sm:col-span-2"
              required
            />
            <FormInput<ExtracurricularFormValues>
              name="schedule"
              label="Jadwal Latihan (Opsional)"
              placeholder="Contoh: Jumat, 14.30 – 16.00"
              leftIcon={<CalendarClock className="size-4" />}
              containerClassName="sm:col-span-2"
            />
            <FormTextarea<ExtracurricularFormValues>
              name="description"
              label="Deskripsi Singkat (Opsional)"
              rows={2}
              containerClassName="sm:col-span-2"
            />
          </FormGroup>

          <FormGroup label="Pembina & Ketentuan">
            <FormInputOption<ExtracurricularFormValues>
              name="coachStaffId"
              label="Pembina Internal"
              options={staffOptions}
              leftIcon={<UserCheck className="size-4" />}
              clearable={false}
            />
            <FormInput<ExtracurricularFormValues>
              name="externalCoachName"
              label="Pembina Eksternal (Opsional)"
              placeholder="Nama pelatih luar"
            />
            <FormSwitch<ExtracurricularFormValues>
              name="isMandatory"
              label="Ekstrakurikuler Wajib"
              description="Wajib diikuti seluruh siswa, misalnya Pramuka."
              containerClassName="sm:col-span-2"
            />
          </FormGroup>

          <FormDialogFooter
            isSubmitting={isPending}
            submitLabel={editing ? "Simpan Perubahan" : "Buat Ekskul"}
            onCancel={() => { onOpenChange(false); }}
          />
        </form>
      </FormProvider>
    </BaseDialog>
  );
}
