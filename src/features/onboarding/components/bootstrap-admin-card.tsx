"use client";

import { Lock, Mail, User, UserCog } from "lucide-react";
import { FormGroup } from "@/components/forms/form-group";
import { FormInput } from "@/components/forms/form-input";
import { FormInputOption } from "@/components/forms/form-input-option";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { BootstrapSchoolInput } from "@/features/onboarding/schemas/onboarding.schemas";

const GENDER_OPTIONS = [
  { value: "L", label: "Laki-laki" },
  { value: "P", label: "Perempuan" },
];

export function BootstrapAdminCard(): React.JSX.Element {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <UserCog className="size-4 text-primary" />
          <span>1. Akun Administrator Sekolah Pertama</span>
        </CardTitle>
        <CardDescription>
          Admin memiliki akses penuh ke seluruh sistem. Setelah selesai, Anda
          dapat mengundang kepala sekolah, guru, orang tua, dan siswa.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <FormGroup label="Identitas &amp; Kredensial Login">
          <FormInput<BootstrapSchoolInput>
            name="adminName"
            label="Nama Lengkap Admin"
            placeholder="Contoh: Ahmad Fauzan"
            leftIcon={<User className="size-4" />}
            required
          />
          <FormInputOption<BootstrapSchoolInput>
            name="adminGender"
            label="Jenis Kelamin"
            options={GENDER_OPTIONS}
            required
          />
          <FormInput<BootstrapSchoolInput>
            name="adminEmail"
            type="email"
            label="Email Admin"
            placeholder="admin@sekolah.sch.id"
            leftIcon={<Mail className="size-4" />}
            required
          />
          <FormInput<BootstrapSchoolInput>
            name="adminPassword"
            type="password"
            label="Kata Sandi (min. 8 karakter)"
            placeholder="••••••••"
            leftIcon={<Lock className="size-4" />}
            required
          />
        </FormGroup>
      </CardContent>
    </Card>
  );
}
