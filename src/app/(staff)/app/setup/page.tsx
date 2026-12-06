import { PortalPageHeader } from "@/components/portal/portal-page-header";
import { Badge } from "@/components/ui/badge";
import type { EducationLevelValue } from "@/config/education-levels";
import { getStaffDashboardData } from "@/features/dashboard/repositories/dashboard.repository";
import { SetupWizardClient } from "@/features/onboarding/components/setup-wizard-client";
import { requirePagePermission } from "@/server/authz/guards";
import { PERMISSIONS } from "@/server/authz/permissions";
import { getActivePeriodContext } from "@/server/context/active-period";

export const dynamic = "force-dynamic";

export default async function SetupWizardPage(): Promise<React.JSX.Element> {
  const ctx = await requirePagePermission([
    PERMISSIONS.SCHOOL_MANAGE,
    PERMISSIONS.SETTINGS_MANAGE,
  ]);

  const periodCtx = await getActivePeriodContext(ctx.schoolId);
  const dashboard = await getStaffDashboardData(
    ctx.schoolId,
    periodCtx.activeAcademicYear?.id
  );

  const cur =
    periodCtx.activeAcademicYear?.curriculumType === "KURIKULUM_2013"
      ? "KURIKULUM_2013"
      : "KURIKULUM_NASIONAL";

  return (
    <div className="space-y-6">
      <PortalPageHeader
        title="Wizard Setup Sekolah"
        description="Kelola preset jenjang pendidikan, kurikulum, dan langkah kesiapan sekolah."
        badge={
          <Badge variant="default">
            {dashboard.completedSteps} / {dashboard.totalSteps} Siap
          </Badge>
        }
      />

      <SetupWizardClient
        schoolName={ctx.school.name}
        initialLevel={ctx.school.level as EducationLevelValue}
        initialCurriculum={cur}
        checklist={dashboard.checklist}
      />
    </div>
  );
}
