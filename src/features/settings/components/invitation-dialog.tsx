"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Send } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormDialogFooter } from "@/components/forms/form-dialog-footer";
import { FormGroup } from "@/components/forms/form-group";
import { FormInput } from "@/components/forms/form-input";
import { FormInputOption } from "@/components/forms/form-input-option";
import { BaseDialog } from "@/components/ui/base-dialog";
import { createInvitationAction } from "@/features/settings/actions/invitation.actions";
import {
  createInvitationSchema,
  type CreateInvitationInput,
} from "@/features/settings/schemas/settings.schemas";

const CHANNEL_OPTIONS = [
  { value: "WHATSAPP", label: "Link Share WhatsApp (Gratis)" },
  { value: "EMAIL", label: "Email" },
  { value: "CODE", label: "Tautan Manual" },
];

interface InvitationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  roles: { id: string; key: string; name: string }[];
  unlinkedStaff: {
    id: string;
    fullName: string;
    email: string | null;
    phone: string | null;
  }[];
  unlinkedStudents: { id: string; fullName: string; nisn: string | null }[];
  unlinkedGuardians: { id: string; fullName: string; phone: string | null }[];
  onCreatedToken: (token: string, target: string) => void;
}

export function InvitationDialog({
  open,
  onOpenChange,
  roles,
  unlinkedStaff,
  unlinkedStudents,
  unlinkedGuardians,
  onCreatedToken,
}: InvitationDialogProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const roleOptions = roles.map((r) => ({ value: r.id, label: r.name }));
  const staffOptions = [
    { value: "", label: "Tidak ditautkan dulu" },
    ...unlinkedStaff.map((s) => ({ value: s.id, label: s.fullName })),
  ];
  const studentOptions = [
    { value: "", label: "Tidak ditautkan dulu" },
    ...unlinkedStudents.map((s) => ({
      value: s.id,
      label: `${s.fullName}${s.nisn ? ` (${s.nisn})` : ""}`,
    })),
  ];
  const guardianOptions = [
    { value: "", label: "Tidak ditautkan dulu" },
    ...unlinkedGuardians.map((g) => ({
      value: g.id,
      label: `${g.fullName}${g.phone ? ` (${g.phone})` : ""}`,
    })),
  ];

  const methods = useForm<CreateInvitationInput>({
    resolver: zodResolver(createInvitationSchema),
    defaultValues: {
      roleId: roles[0]?.id ?? "",
      channel: "WHATSAPP",
      target: "",
      staffId: "",
      studentId: "",
      guardianId: "",
    },
  });

  function onSubmit(values: CreateInvitationInput): void {
    startTransition(async () => {
      const res = await createInvitationAction(values);
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      if (res.validationErrors) {
        toast.error("Periksa peran dan tujuan undangan.");
        return;
      }
      if (res.data?.token) {
        onCreatedToken(res.data.token, values.target);
        toast.success("Undangan berhasil dibuat!");
      }
      methods.reset({
        roleId: values.roleId,
        channel: "WHATSAPP",
        target: "",
        staffId: "",
        studentId: "",
        guardianId: "",
      });
      onOpenChange(false);
      router.refresh();
    });
  }

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Buat Undangan Akun Baru"
      description="Tautan undangan berlaku 7 hari dan dapat langsung dibagikan lewat WhatsApp."
      size="lg"
    >
      <FormProvider {...methods}>
        <form
          onSubmit={(e) => void methods.handleSubmit(onSubmit)(e)}
          className="space-y-4 pt-4"
        >
          <FormGroup label="1. Peran &amp; Penautan Data Induk">
            <FormInputOption<CreateInvitationInput>
              name="roleId"
              label="Peran Akun"
              options={roleOptions}
              containerClassName="sm:col-span-2"
              required
            />
            <FormInputOption<CreateInvitationInput>
              name="staffId"
              label="Tautkan ke Guru / Staf (Opsional)"
              options={staffOptions}
            />
            <FormInputOption<CreateInvitationInput>
              name="guardianId"
              label="Tautkan ke Wali Murid (Opsional)"
              options={guardianOptions}
            />
            <FormInputOption<CreateInvitationInput>
              name="studentId"
              label="Tautkan ke Siswa (Opsional)"
              options={studentOptions}
              containerClassName="sm:col-span-2"
            />
          </FormGroup>

          <FormGroup label="2. Kanal Pengiriman &amp; Tujuan">
            <FormInputOption<CreateInvitationInput>
              name="channel"
              label="Kanal Undangan"
              options={CHANNEL_OPTIONS}
            />
            <FormInput<CreateInvitationInput>
              name="target"
              label="Tujuan (No. WhatsApp / Email)"
              placeholder="0812... atau nama@email.com"
              leftIcon={<Send className="size-4" />}
              required
            />
          </FormGroup>

          <FormDialogFooter
            isSubmitting={isPending}
            submitLabel="Buat Tautan Undangan"
            onCancel={() => { onOpenChange(false); }}
          />
        </form>
      </FormProvider>
    </BaseDialog>
  );
}
