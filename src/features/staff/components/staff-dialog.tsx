"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect, useTransition } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormDialogFooter } from "@/components/forms/form-dialog-footer";
import { BaseDialog } from "@/components/ui/base-dialog";
import { upsertStaffAction } from "@/features/staff/actions/staff.actions";
import { StaffFormFields } from "@/features/staff/components/staff-form-fields";
import {
  upsertStaffSchema,
  type StaffTableRow,
  type UpsertStaffInput,
} from "@/features/staff/schemas/staff.schemas";

function getStaffDefaults(editing: StaffTableRow | null): UpsertStaffInput {
  if (!editing) {
    return {
      fullName: "",
      frontTitle: "",
      backTitle: "",
      nip: "",
      nuptk: "",
      nik: "",
      gender: "L",
      phone: "",
      email: "",
      position: "Guru Kelas / Mapel",
      employmentStatus: "GTY",
      lastEducation: "",
    };
  }
  return {
    id: editing.id,
    fullName: editing.fullName,
    frontTitle: editing.frontTitle ?? "",
    backTitle: editing.backTitle ?? "",
    nip: editing.nip ?? "",
    nuptk: editing.nuptk ?? "",
    nik: "",
    gender: editing.gender,
    phone: editing.phone ?? "",
    email: editing.email ?? "",
    position: editing.position ?? "",
    employmentStatus:
      (editing.employmentStatus as UpsertStaffInput["employmentStatus"]) ??
      "GTY",
    lastEducation: editing.lastEducation ?? "",
  };
}

interface StaffDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editing: StaffTableRow | null;
}

export function StaffDialog({
  open,
  onOpenChange,
  editing,
}: StaffDialogProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const methods = useForm<UpsertStaffInput>({
    resolver: zodResolver(upsertStaffSchema),
    defaultValues: getStaffDefaults(null),
  });

  useEffect(() => {
    if (!open) return;
    methods.reset(getStaffDefaults(editing));
  }, [open, editing, methods]);

  function onSubmit(values: UpsertStaffInput): void {
    startTransition(async () => {
      const res = await upsertStaffAction(values);
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      if (res.validationErrors) {
        toast.error("Periksa kembali data guru/staf yang masih belum valid.");
        return;
      }
      toast.success(
        editing
          ? "Data guru/staf diperbarui."
          : "Guru/staf baru ditambahkan."
      );
      onOpenChange(false);
      router.refresh();
    });
  }

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title={editing ? "Edit Data Guru / Staf" : "Tambah Guru / Staf Baru"}
      description="NIK dienkripsi otomatis dengan AES-256-GCM sebelum disimpan."
      size="lg"
    >
      <FormProvider {...methods}>
        <form
          onSubmit={(e) => void methods.handleSubmit(onSubmit)(e)}
          className="space-y-4 pt-4"
        >
          <StaffFormFields isEditing={Boolean(editing)} />

          <FormDialogFooter
            isSubmitting={isPending}
            submitLabel={editing ? "Simpan Perubahan" : "Simpan Staf"}
            onCancel={() => {
              onOpenChange(false);
            }}
          />
        </form>
      </FormProvider>
    </BaseDialog>
  );
}
