import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { PortalPageHeader } from "@/components/portal/portal-page-header";
import { Button } from "@/components/ui/button";
import { SchoolSettingsForm } from "@/features/settings/components/school-settings-form";
import { getSchoolSettingsData } from "@/features/settings/repositories/settings.repository";
import { requirePagePermission } from "@/server/authz/guards";
import { PERMISSIONS } from "@/server/authz/permissions";

export const dynamic = "force-dynamic";

export default async function SchoolSettingsPage(): Promise<React.JSX.Element> {
  const ctx = await requirePagePermission([
    PERMISSIONS.SCHOOL_MANAGE,
    PERMISSIONS.SETTINGS_MANAGE,
  ]);

  const { school, staffList } = await getSchoolSettingsData(ctx.schoolId);
  const settings =
    school.settings && typeof school.settings === "object"
      ? (school.settings as Record<string, unknown>)
      : {};

  const aiTone =
    settings.aiTone === "ISLAMI" ||
      settings.aiTone === "KRISTIANI" ||
      settings.aiTone === "HANGAT_PAUD"
      ? settings.aiTone
      : "NETRAL";

  return (
    <div className="space-y-6">
      <PortalPageHeader
        title="Profil Sekolah & Gaya AI"
        description="Perbarui informasi satuan pendidikan dan pengaturan narasi AI."
        action={
          <Button
            variant="outline"
            size="sm"
            render={<Link href="/app/settings" />}
          >
            <ArrowLeft className="size-4" />
            <span>Pengaturan</span>
          </Button>
        }
      />

      <SchoolSettingsForm
        staffList={staffList}
        initial={{
          name: school.name,
          level: school.level,
          ownership: school.ownership,
          governingBody: school.governingBody ?? "",
          npsn: school.npsn ?? "",
          nss: school.nss ?? "",
          accreditation: school.accreditation ?? "",
          address: school.address,
          village: school.village ?? "",
          district: school.district ?? "",
          city: school.city ?? "",
          province: school.province ?? "",
          postalCode: school.postalCode ?? "",
          phone: school.phone ?? "",
          email: school.email ?? "",
          website: school.website ?? "",
          principalStaffId: school.principalStaffId ?? "",
          aiTone,
        }}
      />
    </div>
  );
}
