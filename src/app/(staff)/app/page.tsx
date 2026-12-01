import { BookOpenCheck, School, Sparkles, UserCheck, Users } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PortalPageHeader } from "@/components/portal/portal-page-header";
import { StatsCard } from "@/components/shared/stats-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { QuickLinksCard } from "@/features/dashboard/components/quick-links-card";
import { ReadinessChecklistCard } from "@/features/dashboard/components/readiness-checklist-card";
import { RecentAuditsCard } from "@/features/dashboard/components/recent-audits-card";
import { getStaffDashboardData } from "@/features/dashboard/repositories/dashboard.repository";
import { getServerAuthContext } from "@/server/auth/session";
import { getActivePeriodContext } from "@/server/context/active-period";

export const dynamic = "force-dynamic";

export default async function StaffDashboardPage(): Promise<React.JSX.Element> {
  const ctx = await getServerAuthContext();
  if (!ctx) redirect("/login");

  const periodCtx = await getActivePeriodContext(ctx.schoolId);
  const data = await getStaffDashboardData(
    ctx.schoolId,
    periodCtx.activeAcademicYear?.id
  );

  const isReady = data.completedSteps === data.totalSteps;
  const activePeriodText = periodCtx.activeAcademicYear
    ? `Tahun Ajaran ${periodCtx.activeAcademicYear.name} · ${
        periodCtx.activeTerm?.name ?? ""
      }`
    : "Ringkasan operasional dan kesiapan sekolah.";

  return (
    <div className="space-y-6">
      <PortalPageHeader
        title={`Beranda · ${ctx.school.name}`}
        description={activePeriodText}
        badge={
          <Badge variant={isReady ? "success" : "warning"}>
            Kesiapan {data.completedSteps}/{data.totalSteps}
          </Badge>
        }
        action={
          <Button render={<Link href="/app/setup" />}>
            <Sparkles className="size-4" />
            <span>Wizard Setup</span>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard
          label="Siswa Aktif"
          value={data.stats.studentsCount}
          hint="Terdaftar di sekolah"
          icon={Users}
          tone="primary"
        />
        <StatsCard
          label="Guru & Staf"
          value={data.stats.staffCount}
          hint={`${data.stats.pendingInvitationsCount} undangan menunggu`}
          icon={UserCheck}
          tone="success"
        />
        <StatsCard
          label="Rombel Aktif"
          value={data.stats.classGroupsCount}
          hint={`${data.stats.teachingAssignmentsCount} penugasan mengajar`}
          icon={School}
          tone="warning"
        />
        <StatsCard
          label="Master Mapel & TP"
          value={data.stats.subjectsCount}
          hint={`${data.stats.objectivesCount} TP/KD tersimpan`}
          icon={BookOpenCheck}
          tone="primary"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <ReadinessChecklistCard
          checklist={data.checklist}
          completedSteps={data.completedSteps}
          totalSteps={data.totalSteps}
        />
        <div className="space-y-6">
          <QuickLinksCard />
          <RecentAuditsCard audits={data.recentAudits} />
        </div>
      </div>
    </div>
  );
}
