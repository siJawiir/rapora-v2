"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, Phone, Plus, User } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormDialogFooter } from "@/components/forms/form-dialog-footer";
import { FormGroup } from "@/components/forms/form-group";
import { FormInput } from "@/components/forms/form-input";
import { FormInputOption } from "@/components/forms/form-input-option";
import { FormSwitch } from "@/components/forms/form-switch";
import { BaseDialog } from "@/components/ui/base-dialog";
import { Button } from "@/components/ui/button";
import { addStudentGuardianAction } from "@/features/students/actions/student.actions";
import {
  addStudentGuardianSchema,
  type AddStudentGuardianInput,
} from "@/features/students/schemas/student.schemas";

const RELATIONSHIP_OPTIONS = [
  { value: "AYAH", label: "Ayah" },
  { value: "IBU", label: "Ibu" },
  { value: "WALI", label: "Wali" },
];

interface AddGuardianDialogProps {
  studentId: string;
}

export function AddGuardianDialog({
  studentId,
}: AddGuardianDialogProps): React.JSX.Element {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const methods = useForm<AddStudentGuardianInput>({
    resolver: zodResolver(addStudentGuardianSchema),
    defaultValues: {
      studentId,
      fullName: "",
      phone: "",
      email: "",
      occupation: "",
      relationship: "AYAH",
      isPrimary: false,
    },
  });

  function onSubmit(values: AddStudentGuardianInput): void {
    startTransition(async () => {
      const res = await addStudentGuardianAction(values);
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      if (res.validationErrors) {
        toast.error("Periksa kembali data wali murid.");
        return;
      }
      toast.success("Data wali murid berhasil ditautkan.");
      methods.reset({
        studentId,
        fullName: "",
        phone: "",
        email: "",
        occupation: "",
        relationship: "AYAH",
        isPrimary: false,
      });
      setOpen(false);
      router.refresh();
    });
  }

  return (
    <div className="border-t border-border/70 pt-3">
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => { setOpen(true); }}
      >
        <Plus className="size-4" />
        <span>Tambah / Tautkan Wali</span>
      </Button>

      <BaseDialog
        open={open}
        onOpenChange={setOpen}
        title="Tambah / Tautkan Wali Murid"
        description="Jika nomor WhatsApp cocok dengan wali yang sudah ada, relasi otomatis dibagikan."
        size="md"
      >
        <FormProvider {...methods}>
          <form
            onSubmit={(e) => void methods.handleSubmit(onSubmit)(e)}
            className="space-y-4 pt-4"
          >
            <FormGroup label="Identitas & Hubungan">
              <FormInput<AddStudentGuardianInput>
                name="fullName"
                label="Nama Ayah / Ibu / Wali"
                placeholder="Nama lengkap wali"
                leftIcon={<User className="size-4" />}
                containerClassName="sm:col-span-2"
                required
              />
              <FormInputOption<AddStudentGuardianInput>
                name="relationship"
                label="Hubungan dengan Siswa"
                options={RELATIONSHIP_OPTIONS}
                required
              />
              <FormInput<AddStudentGuardianInput>
                name="occupation"
                label="Pekerjaan"
                placeholder="Wiraswasta / ASN / ..."
              />
            </FormGroup>

            <FormGroup label="Kontak & Penanda Tangan Rapor">
              <FormInput<AddStudentGuardianInput>
                name="phone"
                label="No. WhatsApp"
                placeholder="0812..."
                leftIcon={<Phone className="size-4" />}
              />
              <FormInput<AddStudentGuardianInput>
                name="email"
                type="email"
                label="Email (Opsional)"
                placeholder="wali@email.com"
                leftIcon={<Mail className="size-4" />}
              />
              <FormSwitch<AddStudentGuardianInput>
                name="isPrimary"
                label="Jadikan Wali Utama"
                description="Ditampilkan sebagai kontak & penanda tangan utama rapor."
                containerClassName="sm:col-span-2"
              />
            </FormGroup>

            <FormDialogFooter
              isSubmitting={isPending}
              submitLabel="Tautkan Wali"
              onCancel={() => { setOpen(false); }}
            />
          </form>
        </FormProvider>
      </BaseDialog>
    </div>
  );
}
