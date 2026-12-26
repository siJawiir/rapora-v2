import { redirect } from "next/navigation";
import { PortalHeader } from "@/components/portal/portal-header";
import { PortalMobileBottomNav } from "@/components/portal/portal-mobile-bottom-nav";
import { PortalSidebar } from "@/components/portal/portal-sidebar";
import { SchoolProvider } from "@/providers/school-provider";
import { getServerAuthContext } from "@/server/auth/session";
import { type SystemRoleKey } from "@/server/authz/permissions";
import { DEFAULT_ROLE_PERMISSIONS } from "@/server/authz/role-presets";
import { getActivePeriodContext } from "@/server/context/active-period";
import { prisma } from "@/server/db/prisma";
import type { ActiveSchoolInfo } from "@/types/school.types";

export const dynamic = "force-dynamic";

export default async function StaffLayout({
  children,
}: {
  children: React.ReactNode;
}): Promise<React.JSX.Element> {
  const ctx = await getServerAuthContext();

  if (!ctx) {
    const schoolCount = await prisma.school.count().catch(() => 1);
    if (schoolCount === 0) {
      redirect("/setup-awal");
    }
    redirect("/login");
  }

  const isPortalOnly =
    ctx.roleKeys.length > 0 &&
    ctx.roleKeys.every((k) => k === "GUARDIAN" || k === "STUDENT");
  if (isPortalOnly) {
    redirect("/portal");
  }

  const periodCtx = await getActivePeriodContext(ctx.schoolId);
  const primaryRoleKey = ctx.roleKeys[0] as SystemRoleKey | undefined;
  const fallbackRoleName =
    primaryRoleKey && primaryRoleKey in DEFAULT_ROLE_PERMISSIONS
      ? DEFAULT_ROLE_PERMISSIONS[primaryRoleKey].name
      : ctx.roleKeys.join(", ") || "Staf Sekolah";
  const roleLabel =
    ctx.roleNames.length > 0 ? ctx.roleNames.join(" · ") : fallbackRoleName;

  const schoolInfo: ActiveSchoolInfo = {
    schoolId: ctx.schoolId,
    schoolName: ctx.school.name,
    schoolLogoUrl: null,
    schoolLevel: ctx.school.level,
    userId: ctx.user.id,
    userName: ctx.user.name,
    userEmail: ctx.user.email,
    userRole: roleLabel,
    userAvatarUrl: ctx.user.image,
    permissions: [...ctx.permissions],
    roleKeys: ctx.roleKeys,
    periods: periodCtx.periods.map((p) => ({
      id: p.id,
      label: p.label,
      active: p.isActive,
    })),
    activeTermId: periodCtx.activeTerm?.id ?? null,
  };

  return (
    <SchoolProvider value={schoolInfo}>
      <div className="brand-theme-scope flex min-h-dvh w-full overflow-x-clip bg-background print:block print:min-h-0 print:overflow-visible print:bg-white">
        <PortalSidebar />
        <div className="flex min-w-0 flex-1 flex-col print:block">
          <PortalHeader />
          <main className="mx-auto w-full min-w-0 max-w-7xl flex-1 p-4 pb-24 sm:p-6 lg:pb-8 print:m-0 print:max-w-none print:p-0">
            {children}
          </main>
        </div>
        <PortalMobileBottomNav />
      </div>
    </SchoolProvider>
  );
}
