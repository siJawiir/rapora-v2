"use client";

import { FormGroup } from "@/components/forms/form-group";
import { FormInput } from "@/components/forms/form-input";
import { FormInputOption } from "@/components/forms/form-input-option";
import { FormTextarea } from "@/components/forms/form-textarea";
import type { CocurricularFormValues } from "@/features/assessment/schemas/assessment.schemas";

const FORM_OPTIONS = [
  { value: "CROSS_DISCIPLINARY", label: "Pembelajaran Lintas Disiplin" },
  { value: "SEVEN_HABITS", label: "Gerakan 7 Kebiasaan Anak" },
  { value: "P5RA", label: "P5RA (Madrasah)" },
  { value: "OTHER", label: "Lainnya" },
];

export function CocurricularIdentityFields(): React.JSX.Element {
  return (
    <FormGroup label="Identitas Kegiatan">
      <FormInput<CocurricularFormValues>
        name="title"
        label="Nama Kegiatan / Projek"
        placeholder="Contoh: Projek Kebun Sekolah & Gaya Hidup Berkelanjutan"
        containerClassName="sm:col-span-2"
        required
      />
      <FormInput<CocurricularFormValues>
        name="theme"
        label="Tema (Opsional)"
        placeholder="Mis. Gaya Hidup Berkelanjutan"
      />
      <FormInputOption<CocurricularFormValues>
        name="form"
        label="Bentuk Kegiatan"
        options={FORM_OPTIONS}
        clearable={false}
        searchable={false}
        required
      />
      <FormTextarea<CocurricularFormValues>
        name="description"
        label="Catatan Ringkas (Opsional)"
        rows={3}
        containerClassName="sm:col-span-2"
      />
    </FormGroup>
  );
}
