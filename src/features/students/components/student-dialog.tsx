"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect, useTransition } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormDialogFooter } from "@/components/forms/form-dialog-footer";
import { BaseDialog } from "@/components/ui/base-dialog";
import { upsertStudentAction } from "@/features/students/actions/student.actions";
import { StudentFormSections } from "@/features/students/components/student-form-sections";
import {
  upsertStudentSchema,
  type StudentTableRow,
  type UpsertStudentInput,
} from "@/features/students/schemas/student.schemas";

const DEFAULT_STUDENT_VALUES: UpsertStudentInput = {
  fullName: "",
  nickname: "",
  nis: "",
  nisn: "",
  nik: "",
  gender: "L",
  birthPlace: "",
  birthDate: "2018-01-01",
  religion: "ISLAM",
  address: "",
  phone: "",
  entryType: "NEW",
  previousSchool: "",
  guardianFullName: "",
  guardianPhone: "",
  guardianRelationship: "IBU",
  guardianOccupation: "",
};

function getStudentDefaults(
  editing: StudentTableRow | null
): UpsertStudentInput {
  if (!editing) return DEFAULT_STUDENT_VALUES;
  return {
    ...DEFAULT_STUDENT_VALUES,
    id: editing.id,
    fullName: editing.fullName,
    nickname: editing.nickname ?? "",
    nis: editing.nis ?? "",
    nisn: editing.nisn ?? "",
    gender: editing.gender,
    birthPlace: editing.birthPlace ?? "",
    birthDate: editing.birthDate,
    religion: editing.religion as UpsertStudentInput["religion"],
    address: editing.address ?? "",
    phone: editing.phone ?? "",
    entryType: editing.entryType as UpsertStudentInput["entryType"],
    previousSchool: editing.previousSchool ?? "",
  };
}

interface StudentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editing: StudentTableRow | null;
}

export function StudentDialog({
  open,
  onOpenChange,
  editing,
}: StudentDialogProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const methods = useForm<UpsertStudentInput>({
    resolver: zodResolver(upsertStudentSchema),
    defaultValues: DEFAULT_STUDENT_VALUES,
  });

  useEffect(() => {
    if (!open) return;
    methods.reset(getStudentDefaults(editing));
  }, [open, editing, methods]);

  function onSubmit(values: UpsertStudentInput): void {
    startTransition(async () => {
      const res = await upsertStudentAction(values);
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      if (res.validationErrors) {
        toast.error("Periksa kembali data siswa yang masih belum sesuai.");
        return;
      }
      toast.success(
        editing
          ? "Biodata siswa diperbarui."
          : "Siswa baru berhasil didaftarkan."
      );
      onOpenChange(false);
      router.refresh();
    });
  }

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title={editing ? "Edit Biodata Siswa" : "Tambah Siswa Baru"}
      description="NIK dienkripsi otomatis dan wali murid berbagi relasi jika nomor WhatsApp sama."
      size="xl"
    >
      <FormProvider {...methods}>
        <form
          onSubmit={(e) => void methods.handleSubmit(onSubmit)(e)}
          className="space-y-4 pt-4"
        >
          <StudentFormSections isEditing={Boolean(editing)} />

          <FormDialogFooter
            isSubmitting={isPending}
            submitLabel={editing ? "Simpan Perubahan" : "Simpan Siswa"}
            onCancel={() => { onOpenChange(false); }}
          />
        </form>
      </FormProvider>
    </BaseDialog>
  );
}
