import { BookOpenCheck } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/feedback/empty-state";
import { PortalPageHeader } from "@/components/portal/portal-page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TeachingHubView } from "@/features/teaching/components/teaching-hub-view";
import { getTeachingHubData } from "@/features/teaching/repositories/teaching.repository";
import { requirePagePermission } from "@/server/authz/guards";
import { hasPermission, PERMISSIONS } from "@/server/authz/permissions";
import { getActivePeriodContext } from "@/server/context/active-period";

export const dynamic = "force-dynamic";

export default async function TeachingPage(): Promise<React.JSX.Element> {
  const ctx = await requirePagePermission([
    PERMISSIONS.ASSESSMENT_WRITE_OWN,
    PERMISSIONS.ASSESSMENT_READ,
    PERMISSIONS.ASSESSMENT_MANAGE,
    PERMISSIONS.REPORT_COMPILE_OWN,
  ]);
  const periodCtx = await getActivePeriodContext(ctx.schoolId);

  if (!periodCtx.activeAcademicYear) {
    return (
      <div className="space-y-4 sm:space-y-5">
        <PortalPageHeader
          title="Kelas Saya & Penugasan"
          description="Atur tahun ajaran terlebih dahulu untuk menampilkan jadwal mengajar Anda."
        />
        <EmptyState
          icon={<BookOpenCheck className="size-6" />}
          title="Belum ada tahun ajaran aktif"
          description="Buka Wizard Setup atau Pengaturan Tahun Ajaran untuk mengaktifkan semester berjalan."
          action={
            <Button render={<Link href="/app/setup" />}>Buka Wizard Setup</Button>
          }
        />
      </div>
    );
  }

  const canViewAll =
    hasPermission(ctx, PERMISSIONS.ASSESSMENT_MANAGE) ||
    hasPermission(ctx, PERMISSIONS.ASSESSMENT_READ) ||
    hasPermission(ctx, PERMISSIONS.CLASS_READ);

  const data = await getTeachingHubData({
    schoolId: ctx.schoolId,
    academicYearId: periodCtx.activeAcademicYear.id,
    termId: periodCtx.activeTerm?.id,
    staffId: ctx.staffId,
    canViewAll,
  });

  return (
    <div className="space-y-4 sm:space-y-5">
      <PortalPageHeader
        title="Kelas Saya & Penugasan"
        description={`Tahun Ajaran ${periodCtx.activeAcademicYear.name} · ${
          periodCtx.activeTerm?.name ?? ""
        }`}
        badge={
          <Badge variant="default">
            {data.assignments.length} Penugasan
          </Badge>
        }
      />

      <TeachingHubView
        data={data}
        canViewAll={canViewAll}
        hasStaffProfile={Boolean(ctx.staffId)}
      />
    </div>
  );
}
