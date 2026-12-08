import { PortalPageHeader } from "@/components/portal/portal-page-header";
import { ActionTasksCard } from "@/features/dashboard/components/action-tasks-card";
import { QuickLinksCard } from "@/features/dashboard/components/quick-links-card";
import { TeacherClassesCard } from "@/features/dashboard/components/teacher-classes-card";
import type {
  DashboardActionTask,
  DashboardAnnouncementSummary,
} from "@/features/dashboard/repositories/dashboard-tasks.repository";
import type { TeacherDashboardOverview } from "@/features/dashboard/repositories/teacher-dashboard.repository";

interface TeacherDashboardViewProps {
  teacherName: string;
  schoolName: string;
  activePeriodText: string;
  denied: boolean;
  tasks: DashboardActionTask[];
  recentAnnouncements: DashboardAnnouncementSummary[];
  overview: TeacherDashboardOverview;
  permissions: readonly string[];
}

export function TeacherDashboardView({
  teacherName,
  schoolName,
  activePeriodText,
  denied,
  tasks,
  recentAnnouncements,
  overview,
  permissions,
}: TeacherDashboardViewProps): React.JSX.Element {
  const firstName = teacherName.trim().split(/\s+/).at(0) ?? teacherName;

  return (
    <div className="space-y-5">
      {denied ? (
        <div
          role="alert"
          className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm font-medium text-amber-800 dark:text-amber-300"
        >
          Anda tidak memiliki izin untuk membuka halaman yang diminta.
        </div>
      ) : null}

      <PortalPageHeader
        title={`Halo, ${firstName}`}
        description={`${schoolName} · ${activePeriodText}`}
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <ActionTasksCard
            tasks={tasks}
            recentAnnouncements={recentAnnouncements}
          />
          <TeacherClassesCard overview={overview} />
        </div>

        <div>
          <QuickLinksCard permissions={permissions} />
        </div>
      </div>
    </div>
  );
}
