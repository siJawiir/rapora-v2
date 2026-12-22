import { redirect } from "next/navigation";
import { GuardianPortalShell } from "@/components/portal/guardian-portal-shell";
import { getServerAuthContext } from "@/server/auth/session";
import { getActivePeriodContext } from "@/server/context/active-period";

export const dynamic = "force-dynamic";

export default async function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}): Promise<React.JSX.Element> {
  const ctx = await getServerAuthContext();
  if (!ctx) {
    redirect("/login");
  }

  const periodCtx = await getActivePeriodContext(ctx.schoolId);
  const activePeriodLabel =
    periodCtx.activeTerm && periodCtx.activeAcademicYear
      ? `${periodCtx.activeAcademicYear.name} · ${periodCtx.activeTerm.name}`
      : "Periode Belum Diatur";

  const isStaffUser = ctx.roleKeys.some(
    (k) => k !== "GUARDIAN" && k !== "STUDENT"
  );
  const isStudentOnly =
    ctx.roleKeys.includes("STUDENT") &&
    !ctx.roleKeys.includes("GUARDIAN") &&
    !isStaffUser;

  return (
    <GuardianPortalShell
      schoolName={ctx.school.name}
      activePeriodLabel={activePeriodLabel}
      isStaffUser={isStaffUser}
      portalMode={isStudentOnly ? "student" : "guardian"}
      permissions={[...ctx.permissions]}
      userId={ctx.user.id}
      userName={ctx.user.name}
      userEmail={ctx.user.email}
    >
      {children}
    </GuardianPortalShell>
  );
}
