"use client";

import { Globe, Mail, MapPin, Phone } from "lucide-react";
import { FormGroup } from "@/components/forms/form-group";
import { FormInput } from "@/components/forms/form-input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { updateSchoolProfileSchema } from "@/config/education-levels";
import type { z } from "zod";

type SchoolProfileValues = z.infer<typeof updateSchoolProfileSchema>;

export function SchoolAddressCard(): React.JSX.Element {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Alamat &amp; Kontak Resmi</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <FormGroup label="Lokasi Satuan Pendidikan">
          <FormInput<SchoolProfileValues>
            name="address"
            label="Alamat Jalan"
            placeholder="Jl. Pendidikan No. 10"
            leftIcon={<MapPin className="size-4" />}
            containerClassName="sm:col-span-2"
            required
          />
          <FormInput<SchoolProfileValues>
            name="village"
            label="Desa / Kelurahan"
          />
          <FormInput<SchoolProfileValues>
            name="district"
            label="Kecamatan"
          />
          <FormInput<SchoolProfileValues>
            name="city"
            label="Kota / Kabupaten"
          />
          <FormInput<SchoolProfileValues>
            name="province"
            label="Provinsi"
          />
          <FormInput<SchoolProfileValues>
            name="postalCode"
            label="Kode Pos"
          />
        </FormGroup>

        <FormGroup label="Kontak &amp; Laman Sekolah">
          <FormInput<SchoolProfileValues>
            name="phone"
            label="Telepon / WhatsApp"
            placeholder="022-..."
            leftIcon={<Phone className="size-4" />}
          />
          <FormInput<SchoolProfileValues>
            name="email"
            type="email"
            label="Email Resmi"
            placeholder="info@sekolah.sch.id"
            leftIcon={<Mail className="size-4" />}
          />
          <FormInput<SchoolProfileValues>
            name="website"
            label="Website Sekolah"
            placeholder="https://sekolah.sch.id"
            leftIcon={<Globe className="size-4" />}
            containerClassName="sm:col-span-2"
          />
        </FormGroup>
      </CardContent>
    </Card>
  );
}
