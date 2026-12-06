import { BookOpenCheck, School, Sparkles, UserCheck, Users } from "lucide-react";
import Link from "next/link";
import { PortalPageHeader } from "@/components/portal/portal-page-header";
import { StatsCard } from "@/components/shared/stats-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { hasAnyPermission } from "@/config/navigation";
import { QuickLinksCard } from "@/features/dashboard/components/quick-links-card";
import { ReadinessChecklistCard } from "@/features/dashboard/components/readiness-checklist-card";
import { RecentAuditsCard } from "@/features/dashboard/components/recent-audits-card";
import { getStaffDashboardData } from "@/features/dashboard/repositories/dashboard.repository";
import { requirePagePermission } from "@/server/authz/guards";
import { PERMISSIONS } from "@/server/authz/permissions";
import { getActivePeriodContext } from "@/server/context/active-period";

export const dynamic = "force-dynamic";

export default async function StaffDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ denied?: string }>;
}): Promise<React.JSX.Element> {
  const ctx = await requirePagePermission();
  const { denied } = await searchParams;

  const periodCtx = await getActivePeriodContext(ctx.schoolId);
  const data = await getStaffDashboardData(
    ctx.schoolId,
    periodCtx.activeAcademicYear?.id
  );

  const canManageSetup = hasAnyPermission(ctx.permissions, [
    PERMISSIONS.SCHOOL_MANAGE,
    PERMISSIONS.SETTINGS_MANAGE,
  ]);
  const canReadAudit = hasAnyPermission(ctx.permissions, [
    PERMISSIONS.AUDIT_READ,
  ]);

  const isReady = data.completedSteps === data.totalSteps;
  const activePeriodText = periodCtx.activeAcademicYear
    ? `Tahun Ajaran ${periodCtx.activeAcademicYear.name} · ${
        periodCtx.activeTerm?.name ?? ""
      }`
    : "Ringkasan operasional dan kesiapan sekolah.";

  return (
    <div className="space-y-6">
      {denied === "1" && (
        <div
          role="alert"
          className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm font-medium text-amber-800 dark:text-amber-300"
        >
          Anda tidak memiliki izin untuk membuka halaman yang diminta.
        </div>
      )}

      <PortalPageHeader
        title={`Beranda · ${ctx.school.name}`}
        description={activePeriodText}
        badge={
          canManageSetup ? (
            <Badge variant={isReady ? "success" : "warning"}>
              Kesiapan {data.completedSteps}/{data.totalSteps}
            </Badge>
          ) : undefined
        }
        action={
          canManageSetup ? (
            <Button className="rounded-lg" render={<Link href="/app/setup" />}>
              <Sparkles className="size-4" />
              <span>Wizard Setup</span>
            </Button>
          ) : undefined
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard
          label="Siswa Aktif"
          value={data.stats.studentsCount}
          hint="Terdaftar di sekolah"
          icon={Users}
        />
        <StatsCard
          label="Guru & Staf"
          value={data.stats.staffCount}
          hint={`${data.stats.pendingInvitationsCount} undangan menunggu`}
          icon={UserCheck}
        />
        <StatsCard
          label="Rombel Aktif"
          value={data.stats.classGroupsCount}
          hint={`${data.stats.teachingAssignmentsCount} penugasan mengajar`}
          icon={School}
        />
        <StatsCard
          label="Master Mapel & TP"
          value={data.stats.subjectsCount}
          hint={`${data.stats.objectivesCount} TP/KD tersimpan`}
          icon={BookOpenCheck}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {canManageSetup && (
          <ReadinessChecklistCard
            checklist={data.checklist}
            completedSteps={data.completedSteps}
            totalSteps={data.totalSteps}
          />
        )}
        <div
          className={
            canManageSetup ? "space-y-6" : "space-y-6 lg:col-span-3"
          }
        >
          <QuickLinksCard permissions={ctx.permissions} />
          {canReadAudit && <RecentAuditsCard audits={data.recentAudits} />}
        </div>
      </div>
    </div>
  );
}
