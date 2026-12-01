"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { BookOpen, Hash } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useTransition } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormDialogFooter } from "@/components/forms/form-dialog-footer";
import { FormGroup } from "@/components/forms/form-group";
import { FormInput } from "@/components/forms/form-input";
import { FormInputOption } from "@/components/forms/form-input-option";
import { FormSwitch } from "@/components/forms/form-switch";
import { BaseDialog } from "@/components/ui/base-dialog";
import { upsertSubjectAction } from "@/features/settings/actions/curriculum.actions";
import {
  subjectSchema,
  type SubjectInput,
} from "@/features/settings/schemas/settings.schemas";

const SUBJECT_KIND_OPTIONS = [
  { value: "SUBJECT", label: "Mata Pelajaran" },
  { value: "PAUD_ELEMENT", label: "Elemen Capaian PAUD" },
  { value: "PROGRAM", label: "Program / Ekstrakurikuler" },
];

const SUBJECT_GROUP_OPTIONS = [
  { value: "GENERAL", label: "Umum" },
  { value: "RELIGION", label: "Pendidikan Agama" },
  { value: "PAI_MADRASAH", label: "PAI & B. Arab Madrasah" },
  { value: "GROUP_A", label: "Kelompok A" },
  { value: "GROUP_B", label: "Kelompok B" },
  { value: "GROUP_C_PEMINATAN", label: "Peminatan / Pilihan" },
  { value: "VOCATIONAL", label: "Kejuruan / Produktif" },
  { value: "LOCAL_CONTENT", label: "Muatan Lokal" },
  { value: "ELECTIVE", label: "Pilihan / Ekskul" },
];

export interface SubjectRowItem {
  id: string;
  code: string;
  name: string;
  shortName: string | null;
  kind: "SUBJECT" | "PAUD_ELEMENT" | "PROGRAM";
  group: string;
  isHomeroomDefault: boolean;
  status: string;
}

interface SubjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editing: SubjectRowItem | null;
}

export function SubjectDialog({
  open,
  onOpenChange,
  editing,
}: SubjectDialogProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const methods = useForm<SubjectInput>({
    resolver: zodResolver(subjectSchema),
    defaultValues: {
      code: "",
      name: "",
      shortName: "",
      kind: "SUBJECT",
      group: "GENERAL",
      isHomeroomDefault: false,
    },
  });

  useEffect(() => {
    if (!open) return;
    if (editing) {
      methods.reset({
        id: editing.id,
        code: editing.code,
        name: editing.name,
        shortName: editing.shortName ?? "",
        kind: editing.kind,
        group: editing.group as SubjectInput["group"],
        isHomeroomDefault: editing.isHomeroomDefault,
      });
    } else {
      methods.reset({
        code: "",
        name: "",
        shortName: "",
        kind: "SUBJECT",
        group: "GENERAL",
        isHomeroomDefault: false,
      });
    }
  }, [open, editing, methods]);

  function onSubmit(values: SubjectInput): void {
    startTransition(async () => {
      const res = await upsertSubjectAction(values);
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      if (res.validationErrors) {
        toast.error("Periksa kembali data mata pelajaran.");
        return;
      }
      toast.success(
        editing ? "Mata pelajaran diperbarui." : "Mata pelajaran ditambahkan."
      );
      onOpenChange(false);
      router.refresh();
    });
  }

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title={editing ? "Edit Mata Pelajaran" : "Tambah Mata Pelajaran Master"}
      description="Mapel disimpan sebagai data master sekolah dan bebas Anda ubah atau arsipkan."
      size="lg"
    >
      <FormProvider {...methods}>
        <form
          onSubmit={(e) => void methods.handleSubmit(onSubmit)(e)}
          className="space-y-4 pt-4"
        >
          <FormGroup label="Identitas Mata Pelajaran">
            <FormInput<SubjectInput>
              name="name"
              label="Nama Mata Pelajaran"
              placeholder="Contoh: Matematika / Tahfidz Al-Qur'an"
              leftIcon={<BookOpen className="size-4" />}
              containerClassName="sm:col-span-2"
              required
            />
            <FormInput<SubjectInput>
              name="code"
              label="Kode Mapel"
              placeholder="MTK / TAHFIDZ"
              leftIcon={<Hash className="size-4" />}
              required
            />
            <FormInput<SubjectInput>
              name="shortName"
              label="Nama Singkat (Opsional)"
              placeholder="Untuk label kolom sempit"
            />
          </FormGroup>

          <FormGroup label="Klasifikasi &amp; Penugasan Default">
            <FormInputOption<SubjectInput>
              name="kind"
              label="Jenis"
              options={SUBJECT_KIND_OPTIONS}
              required
            />
            <FormInputOption<SubjectInput>
              name="group"
              label="Kelompok Mapel"
              options={SUBJECT_GROUP_OPTIONS}
              required
            />
            <FormSwitch<SubjectInput>
              name="isHomeroomDefault"
              label="Default diampu oleh Wali Kelas"
              description="Dicentang otomatis saat menugaskan wali kelas (SD/MI/PAUD)."
              containerClassName="sm:col-span-2"
            />
          </FormGroup>

          <FormDialogFooter
            isSubmitting={isPending}
            submitLabel={editing ? "Simpan Perubahan" : "Simpan Mapel"}
            onCancel={() => { onOpenChange(false); }}
          />
        </form>
      </FormProvider>
    </BaseDialog>
  );
}
