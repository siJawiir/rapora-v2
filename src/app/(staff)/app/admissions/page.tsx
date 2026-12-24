import { PortalPageHeader } from "@/components/portal/portal-page-header";
import { Badge } from "@/components/ui/badge";
import { getEducationLevelLabel } from "@/config/education-levels";
import { AdmissionsWorkspace } from "@/features/admissions/components/admissions-workspace";
import { getAdmissionsWorkspaceData } from "@/features/admissions/repositories/admissions-workspace.repository";
import { requirePagePermission } from "@/server/authz/guards";
import { hasPermission, PERMISSIONS } from "@/server/authz/permissions";

type AdmissionTab = "applicants" | "periods" | "selection";

function normalizeTab(raw: string | undefined): AdmissionTab {
  if (raw === "periods" || raw === "selection") {
    return raw;
  }
  return "applicants";
}

export default async function AdmissionsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; periodId?: string }>;
}): Promise<React.JSX.Element> {
  const ctx = await requirePagePermission([
    PERMISSIONS.ADMISSION_MANAGE,
    PERMISSIONS.ADMISSION_VERIFY,
  ]);
  const params = await searchParams;
  const activeTab = normalizeTab(params.tab);
  const data = await getAdmissionsWorkspaceData(ctx.schoolId, params.periodId);

  const canManage = hasPermission(ctx, PERMISSIONS.ADMISSION_MANAGE);
  const canVerify =
    canManage || hasPermission(ctx, PERMISSIONS.ADMISSION_VERIFY);

  return (
    <div className="space-y-4">
      <PortalPageHeader
        title="SPMB (Penerimaan Murid Baru)"
        description="Kelola periode pendaftaran, verifikasi berkas split-view berbantuan AI, seleksi otomatis, dan konversi siswa baru."
        badge={<Badge variant="info">{getEducationLevelLabel(data.school.level)}</Badge>}
      />

      <AdmissionsWorkspace
        data={data}
        activeTab={activeTab}
        canManage={canManage}
        canVerify={canVerify}
      />
    </div>
  );
}
