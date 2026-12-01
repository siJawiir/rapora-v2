"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { School, UserCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useTransition } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormDialogFooter } from "@/components/forms/form-dialog-footer";
import { FormGroup } from "@/components/forms/form-group";
import { FormInput } from "@/components/forms/form-input";
import { FormInputNumber } from "@/components/forms/form-input-number";
import { FormInputOption } from "@/components/forms/form-input-option";
import { BaseDialog } from "@/components/ui/base-dialog";
import { upsertClassGroupAction } from "@/features/classes/actions/class-group.actions";
import {
  upsertClassGroupSchema,
  type ClassGroupCardItem,
  type UpsertClassGroupInput,
} from "@/features/classes/schemas/class.schemas";

interface ClassDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  academicYearId: string;
  editing: ClassGroupCardItem | null;
  gradeLevels: { id: string; name: string; phase: string }[];
  staffList: { id: string; fullName: string }[];
}

export function ClassDialog({
  open,
  onOpenChange,
  academicYearId,
  editing,
  gradeLevels,
  staffList,
}: ClassDialogProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const levelOptions = gradeLevels.map((gl) => ({
    value: gl.id,
    label: `${gl.name} (Fase ${gl.phase})`,
  }));

  const staffOptions = [
    { value: "", label: "Belum ditetapkan" },
    ...staffList.map((s) => ({ value: s.id, label: s.fullName })),
  ];

  const methods = useForm<UpsertClassGroupInput>({
    resolver: zodResolver(upsertClassGroupSchema),
    defaultValues: {
      academicYearId,
      gradeLevelId: gradeLevels[0]?.id ?? "",
      name: "",
      program: "",
      homeroomStaffId: "",
      capacity: 32,
    },
  });

  useEffect(() => {
    if (!open) return;
    if (editing) {
      methods.reset({
        id: editing.id,
        academicYearId,
        gradeLevelId: editing.gradeLevel.id,
        name: editing.name,
        program: editing.program ?? "",
        homeroomStaffId: editing.homeroomStaff?.id ?? "",
        capacity: editing.capacity ?? null,
      });
    } else {
      methods.reset({
        academicYearId,
        gradeLevelId: gradeLevels[0]?.id ?? "",
        name: "",
        program: "",
        homeroomStaffId: "",
        capacity: 32,
      });
    }
  }, [open, editing, academicYearId, gradeLevels, methods]);

  function onSubmit(values: UpsertClassGroupInput): void {
    startTransition(async () => {
      const res = await upsertClassGroupAction(values);
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      if (res.validationErrors) {
        toast.error("Periksa kembali data rombel.");
        return;
      }
      toast.success(
        editing ? "Rombel diperbarui." : "Rombel baru berhasil dibuat."
      );
      onOpenChange(false);
      router.refresh();
    });
  }

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title={editing ? "Edit Rombel" : "Buat Rombel Baru"}
      description="Tetapkan tingkat kelas, nama rombel, kapasitas, dan wali kelas."
      size="lg"
    >
      <FormProvider {...methods}>
        <form
          onSubmit={(e) => void methods.handleSubmit(onSubmit)(e)}
          className="space-y-4 pt-4"
        >
          <FormGroup label="Identitas Rombongan Belajar">
            <FormInputOption<UpsertClassGroupInput>
              name="gradeLevelId"
              label="Tingkat / Fase"
              options={levelOptions}
              required
            />
            <FormInput<UpsertClassGroupInput>
              name="name"
              label="Nama Rombel"
              placeholder="Contoh: 1A / VII-B / TK-B Anggrek"
              leftIcon={<School className="size-4" />}
              required
            />
            <FormInput<UpsertClassGroupInput>
              name="program"
              label="Program / Jurusan (Opsional)"
              placeholder="Contoh: IPA / Tahfidz / RPL"
            />
            <FormInputNumber<UpsertClassGroupInput>
              name="capacity"
              label="Kapasitas Siswa"
              fallbackValue={null}
              min={1}
              max={100}
            />
          </FormGroup>

          <FormGroup label="Wali Kelas">
            <FormInputOption<UpsertClassGroupInput>
              name="homeroomStaffId"
              label="Guru Wali Kelas"
              options={staffOptions}
              leftIcon={<UserCheck className="size-4" />}
              containerClassName="sm:col-span-2"
            />
          </FormGroup>

          <FormDialogFooter
            isSubmitting={isPending}
            submitLabel={editing ? "Simpan Perubahan" : "Simpan Rombel"}
            onCancel={() => { onOpenChange(false); }}
          />
        </form>
      </FormProvider>
    </BaseDialog>
  );
}
