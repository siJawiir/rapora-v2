"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useTransition } from "react";
import { Controller, FormProvider, useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormDialogFooter } from "@/components/forms/form-dialog-footer";
import { FormInput } from "@/components/forms/form-input";
import { BaseDialog } from "@/components/ui/base-dialog";
import { InputOption } from "@/components/ui/input-option";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createCustomRoleAction } from "@/features/settings/actions/role.actions";
import type { EffectiveSchoolRole } from "@/features/settings/repositories/roles.repository";
import {
  createCustomRoleSchema,
  type CreateCustomRoleInput,
} from "@/features/settings/schemas/role.schemas";

interface CreateRoleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  roles: EffectiveSchoolRole[];
  initialCopyFromRole?: EffectiveSchoolRole | null;
  onCreated: (roleId: string) => void;
}

export function CreateRoleDialog({
  open,
  onOpenChange,
  roles,
  initialCopyFromRole,
  onCreated,
}: CreateRoleDialogProps): React.JSX.Element {
  const [isPending, startTransition] = useTransition();

  const methods = useForm<CreateCustomRoleInput>({
    resolver: zodResolver(createCustomRoleSchema),
    defaultValues: {
      name: "",
      description: "",
      permissions: [],
      copyFromRoleId: "",
    },
  });

  useEffect(() => {
    if (!open) return;
    methods.reset({
      name: initialCopyFromRole ? `${initialCopyFromRole.name} (Salinan)` : "",
      description: initialCopyFromRole?.description ?? "",
      permissions: [],
      copyFromRoleId: initialCopyFromRole?.id ?? "",
    });
  }, [open, initialCopyFromRole, methods]);

  const roleOptions = [
    { value: "", label: "Mulai kosong (tanpa izin awal)" },
    ...roles
      .filter((r) => !r.isLocked)
      .map((r) => ({
        value: r.id,
        label: r.name,
        description: `${r.permissions.length} izin aktif`,
      })),
  ];

  function onSubmit(values: CreateCustomRoleInput): void {
    startTransition(async () => {
      const res = await createCustomRoleAction(values);
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      if (res.validationErrors) {
        toast.error("Periksa kembali data peran yang dimasukkan.");
        return;
      }
      toast.success("Peran khusus sekolah berhasil dibuat.");
      onOpenChange(false);
      if (res.data?.id) {
        onCreated(res.data.id);
      }
    });
  }

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Buat Peran Khusus Sekolah"
      description="Tambahkan peran baru lalu sesuaikan izin tiap modul sesuai kebutuhan sekolah."
      size="md"
    >
      <FormProvider {...methods}>
        <form
          onSubmit={(e) => void methods.handleSubmit(onSubmit)(e)}
          className="space-y-4 pt-4"
        >
          <FormInput<CreateCustomRoleInput>
            name="name"
            label="Nama Peran"
            placeholder="Contoh: Operator Rapor / Koordinator Kelas"
            required
          />

          <div className="space-y-1.5">
            <Label htmlFor="role-desc">Deskripsi (Opsional)</Label>
            <Textarea
              id="role-desc"
              rows={2}
              placeholder="Ringkasan tugas atau ruang lingkup peran ini"
              className="min-h-16"
              {...methods.register("description")}
            />
          </div>

          <div className="space-y-1.5">
            <Label>Salin Izin Awal Dari Peran</Label>
            <Controller
              name="copyFromRoleId"
              control={methods.control}
              render={({ field }) => (
                <InputOption
                  value={field.value ?? ""}
                  onValueChange={field.onChange}
                  options={roleOptions}
                  searchable={roleOptions.length > 6}
                  placeholder="Pilih templat izin awal..."
                />
              )}
            />
          </div>

          <FormDialogFooter
            isSubmitting={isPending}
            submitLabel="Buat Peran"
            onCancel={() => {
              onOpenChange(false);
            }}
          />
        </form>
      </FormProvider>
    </BaseDialog>
  );
}
