import { BookOpenCheck, School, Sparkles, UserCheck, Users } from "lucide-react";
import Link from "next/link";
import { PortalPageHeader } from "@/components/portal/portal-page-header";
import { StatsCard } from "@/components/shared/stats-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { hasAnyPermission, isPureTeacherPermissions } from "@/config/navigation";
import { ActionTasksCard } from "@/features/dashboard/components/action-tasks-card";
import { QuickLinksCard } from "@/features/dashboard/components/quick-links-card";
import { ReadinessChecklistCard } from "@/features/dashboard/components/readiness-checklist-card";
import { RecentAuditsCard } from "@/features/dashboard/components/recent-audits-card";
import { TeacherDashboardView } from "@/features/dashboard/components/teacher-dashboard-view";
import { getStaffDashboardData } from "@/features/dashboard/repositories/dashboard.repository";
import { fetchDashboardTasksAndAnnouncements } from "@/features/dashboard/repositories/dashboard-tasks.repository";
import { getTeacherDashboardOverview } from "@/features/dashboard/repositories/teacher-dashboard.repository";
import { requirePagePermission } from "@/server/authz/guards";
import { hasPermission, PERMISSIONS } from "@/server/authz/permissions";
import { getActivePeriodContext } from "@/server/context/active-period";

export const dynamic = "force-dynamic";

async function fetchTeacherDashboardBundle(args: {
  schoolId: string;
  academicYearId?: string | null;
  termId?: string | null;
  staffId?: string | null;
  homeroomClassGroupIds?: readonly string[];
}): Promise<{
  taskSummary: Awaited<ReturnType<typeof fetchDashboardTasksAndAnnouncements>>;
  overview: Awaited<ReturnType<typeof getTeacherDashboardOverview>>;
}> {
  const [taskSummary, overview] = await Promise.all([
    fetchDashboardTasksAndAnnouncements(args.schoolId, args.academicYearId, {
      homeroomClassGroupIds: args.homeroomClassGroupIds,
      canApproveReport: false,
      canPublishReport: false,
    }),
    getTeacherDashboardOverview({
      schoolId: args.schoolId,
      academicYearId: args.academicYearId,
      termId: args.termId,
      staffId: args.staffId,
    }),
  ]);
  return { taskSummary, overview };
}

export default async function StaffDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ denied?: string }>;
}): Promise<React.JSX.Element> {
  const ctx = await requirePagePermission();
  const { denied } = await searchParams;
  const periodCtx = await getActivePeriodContext(ctx.schoolId);

  const activePeriodText = periodCtx.activeAcademicYear
    ? `TA ${periodCtx.activeAcademicYear.name} · ${periodCtx.activeTerm?.name ?? ""}`
    : "Ringkasan operasional sekolah";

  if (isPureTeacherPermissions(ctx.permissions)) {
    const { taskSummary, overview } = await fetchTeacherDashboardBundle({
      schoolId: ctx.schoolId,
      academicYearId: periodCtx.activeAcademicYear?.id,
      termId: periodCtx.activeTerm?.id,
      staffId: ctx.staffId,
      homeroomClassGroupIds: ctx.homeroomClassGroupIds,
    });

    return (
      <TeacherDashboardView
        teacherName={ctx.user.name}
        schoolName={ctx.school.name}
        activePeriodText={activePeriodText}
        denied={denied === "1"}
        tasks={taskSummary.tasks}
        recentAnnouncements={taskSummary.recentAnnouncements}
        overview={overview}
        permissions={ctx.permissions}
      />
    );
  }

  const data = await getStaffDashboardData(
    ctx.schoolId,
    periodCtx.activeAcademicYear?.id,
    {
      homeroomClassGroupIds: ctx.homeroomClassGroupIds,
      canApproveReport: hasPermission(ctx, PERMISSIONS.REPORT_APPROVE),
      canPublishReport: hasPermission(ctx, PERMISSIONS.REPORT_PUBLISH),
    }
  );

  const canManageSetup = hasAnyPermission(ctx.permissions, [
    PERMISSIONS.SCHOOL_MANAGE,
    PERMISSIONS.SETTINGS_MANAGE,
  ]);
  const canReadAudit = hasAnyPermission(ctx.permissions, [PERMISSIONS.AUDIT_READ]);
  const showSchoolSummaryStats = hasAnyPermission(ctx.permissions, [
    PERMISSIONS.SCHOOL_MANAGE,
    PERMISSIONS.SETTINGS_MANAGE,
    PERMISSIONS.STUDENT_MANAGE,
    PERMISSIONS.CLASS_MANAGE,
    PERMISSIONS.STAFF_READ,
    PERMISSIONS.ANALYTICS_SCHOOL,
  ]);
  const isReady = data.completedSteps === data.totalSteps;

  return (
    <div className="space-y-5">
      {denied === "1" ? (
        <div
          role="alert"
          className="rounded-3xl border border-amber-500/30 bg-amber-500/10 px-5 py-3 text-sm font-medium text-amber-800 dark:text-amber-300"
        >
          Anda tidak memiliki izin untuk membuka halaman yang diminta.
        </div>
      ) : null}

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
            <Button render={<Link href="/app/setup" />}>
              <Sparkles className="size-4" />
              <span>Wizard Setup</span>
            </Button>
          ) : undefined
        }
      />

      {showSchoolSummaryStats ? (
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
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
            hint={`${data.stats.pendingInvitationsCount} undangan`}
            icon={UserCheck}
            tone="info"
          />
          <StatsCard
            label="Rombel Aktif"
            value={data.stats.classGroupsCount}
            hint={`${data.stats.teachingAssignmentsCount} penugasan`}
            icon={School}
            tone="success"
          />
          <StatsCard
            label="Mapel & TP"
            value={data.stats.subjectsCount}
            hint={`${data.stats.objectivesCount} TP/KD`}
            icon={BookOpenCheck}
            tone="warning"
          />
        </div>
      ) : null}

      <div className="grid items-start gap-5 lg:grid-cols-3">
        {canManageSetup ? (
          <ReadinessChecklistCard
            checklist={data.checklist}
            completedSteps={data.completedSteps}
            totalSteps={data.totalSteps}
          />
        ) : null}
        <div className={canManageSetup ? "min-w-0 space-y-5 lg:col-span-2" : "min-w-0 space-y-5 lg:col-span-3"}>
          <ActionTasksCard tasks={data.tasks} recentAnnouncements={data.recentAnnouncements} />
          <QuickLinksCard permissions={ctx.permissions} />
          {canReadAudit ? <RecentAuditsCard audits={data.recentAudits} /> : null}
        </div>
      </div>
    </div>
  );
}
