import { PortalPageHeader } from "@/components/portal/portal-page-header";
import { Badge } from "@/components/ui/badge";
import { AnalyticsWorkspace } from "@/features/analytics/components/analytics-workspace";
import { getAnalyticsWorkspaceData } from "@/features/analytics/repositories/analytics-workspace.repository";
import { requirePagePermission } from "@/server/authz/guards";
import { hasPermission, PERMISSIONS } from "@/server/authz/permissions";

type AnalyticsTab = "overview" | "ews" | "assistant";

function normalizeTab(raw: string | undefined): AnalyticsTab {
  if (raw === "ews" || raw === "assistant") {
    return raw;
  }
  return "overview";
}

export default async function AnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; classId?: string }>;
}): Promise<React.JSX.Element> {
  const ctx = await requirePagePermission([
    PERMISSIONS.ANALYTICS_SCHOOL,
    PERMISSIONS.ANALYTICS_OWN,
  ]);
  const params = await searchParams;
  const activeTab = normalizeTab(params.tab);

  const allowedClassGroupIds = hasPermission(ctx, PERMISSIONS.ANALYTICS_SCHOOL)
    ? null
    : (ctx.homeroomClassGroupIds ?? []);

  const data = await getAnalyticsWorkspaceData({
    schoolId: ctx.schoolId,
    classGroupId: params.classId,
    allowedClassGroupIds,
  });

  return (
    <div className="space-y-4">
      <PortalPageHeader
        title="Analitik Sekolah & AI Suite"
        description="Pantau tren kehadiran, capaian pembelajaran, Early Warning System internal, dan asisten AI."
        badge={<Badge variant="info">{data.activeTermName}</Badge>}
      />

      <AnalyticsWorkspace data={data} activeTab={activeTab} />
    </div>
  );
}
