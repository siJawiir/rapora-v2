import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { PortalPageHeader } from "@/components/portal/portal-page-header";
import { Button } from "@/components/ui/button";
import { AcademicYearsSection } from "@/features/settings/components/academic-years-section";
import { getAcademicYearsData } from "@/features/settings/repositories/settings.repository";
import { requirePagePermission } from "@/server/authz/guards";
import { PERMISSIONS } from "@/server/authz/permissions";

export const dynamic = "force-dynamic";

export default async function AcademicYearsPage(): Promise<React.JSX.Element> {
  const ctx = await requirePagePermission([
    PERMISSIONS.SCHOOL_MANAGE,
    PERMISSIONS.SETTINGS_MANAGE,
    PERMISSIONS.CURRICULUM_MANAGE,
  ]);

  const years = await getAcademicYearsData(ctx.schoolId);

  return (
    <div className="space-y-6">
      <PortalPageHeader
        title="Tahun Ajaran & Semester"
        description="Atur tahun ajaran, semester aktif, dan mode kurikulum per tahun."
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

      <AcademicYearsSection years={years} />
    </div>
  );
}
