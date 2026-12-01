"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Building2, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { FormGroup } from "@/components/forms/form-group";
import { FormInput } from "@/components/forms/form-input";
import { FormInputOption } from "@/components/forms/form-input-option";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  EDUCATION_LEVEL_VALUES,
  updateSchoolProfileSchema,
} from "@/config/education-levels";
import { updateSchoolProfileAction } from "@/features/settings/actions/school.actions";
import { SchoolAddressCard } from "@/features/settings/components/school-address-card";

export type SchoolProfileFormValues = z.infer<typeof updateSchoolProfileSchema>;

const LEVEL_OPTIONS = EDUCATION_LEVEL_VALUES.map((lv) => ({
  value: lv,
  label: lv.replace(/_/g, " / "),
}));

const OWNERSHIP_OPTIONS = [
  { value: "SWASTA", label: "Swasta" },
  { value: "NEGERI", label: "Negeri" },
];

const AI_TONE_OPTIONS = [
  { value: "NETRAL", label: "Netral Akademik (Sekolah Umum)" },
  { value: "ISLAMI", label: "Islami / Madrasah" },
  { value: "KRISTIANI", label: "Kristiani" },
  { value: "HANGAT_PAUD", label: "Hangat & Persuasif (PAUD/TK)" },
];

interface SchoolSettingsFormProps {
  initial: SchoolProfileFormValues;
  staffList: { id: string; fullName: string; position: string | null }[];
}

export function SchoolSettingsForm({
  initial,
  staffList,
}: SchoolSettingsFormProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const principalOptions = [
    { value: "", label: "Belum ditetapkan" },
    ...staffList.map((st) => ({
      value: st.id,
      label: `${st.fullName}${st.position ? ` (${st.position})` : ""}`,
    })),
  ];

  const methods = useForm<SchoolProfileFormValues>({
    resolver: zodResolver(updateSchoolProfileSchema),
    defaultValues: initial,
  });

  function onSubmit(values: SchoolProfileFormValues): void {
    startTransition(async () => {
      const res = await updateSchoolProfileAction(values);
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      if (res.validationErrors) {
        toast.error("Periksa kembali data profil sekolah.");
        return;
      }
      toast.success("Profil sekolah berhasil diperbarui.");
      router.refresh();
    });
  }

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={(e) => void methods.handleSubmit(onSubmit)(e)}
        className="space-y-6"
      >
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Identitas Satuan Pendidikan
            </CardTitle>
            <CardDescription>
              Ditampilkan pada kop rapor resmi, SKL, dan halaman verifikasi QR.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormGroup label="Informasi Dasar &amp; Legalitas">
              <FormInput<SchoolProfileFormValues>
                name="name"
                label="Nama Sekolah / Madrasah"
                leftIcon={<Building2 className="size-4" />}
                containerClassName="sm:col-span-2"
                required
              />
              <FormInputOption<SchoolProfileFormValues>
                name="level"
                label="Jenjang"
                options={LEVEL_OPTIONS}
                required
              />
              <FormInputOption<SchoolProfileFormValues>
                name="ownership"
                label="Status Kepemilikan"
                options={OWNERSHIP_OPTIONS}
                required
              />
              <FormInput<SchoolProfileFormValues> name="npsn" label="NPSN" />
              <FormInput<SchoolProfileFormValues>
                name="nss"
                label="NSS / NSM"
              />
              <FormInput<SchoolProfileFormValues>
                name="accreditation"
                label="Akreditasi"
                placeholder="A / B / C"
              />
              <FormInput<SchoolProfileFormValues>
                name="governingBody"
                label="Yayasan / Instansi Pembina"
              />
            </FormGroup>

            <FormGroup
              label="Pimpinan &amp; Pengaturan Gaya AI"
              description="Digunakan untuk penanda tangan rapor dan nada deskripsi otomatis DeepSeek AI."
            >
              <FormInputOption<SchoolProfileFormValues>
                name="principalStaffId"
                label="Kepala Sekolah / Madrasah"
                options={principalOptions}
              />
              <FormInputOption<SchoolProfileFormValues>
                name="aiTone"
                label="Gaya Bahasa AI Narasi Rapor"
                options={AI_TONE_OPTIONS}
              />
            </FormGroup>
          </CardContent>
        </Card>

        <SchoolAddressCard />

        <div className="flex justify-end">
          <Button type="submit" disabled={isPending}>
            <Save className="size-4" />
            <span>{isPending ? "Menyimpan..." : "Simpan Profil Sekolah"}</span>
          </Button>
        </div>
      </form>
    </FormProvider>
  );
}
