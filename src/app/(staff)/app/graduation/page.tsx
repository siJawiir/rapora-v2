import { GraduationCap } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/feedback/empty-state";
import { PortalPageHeader } from "@/components/portal/portal-page-header";
import { Button } from "@/components/ui/button";
import { GraduationWorkspace } from "@/features/graduation/components/graduation-workspace";
import { getGraduationWorkspaceData } from "@/features/graduation/repositories/graduation-workspace.repository";
import { requirePagePermission } from "@/server/authz/guards";
import { hasPermission, PERMISSIONS } from "@/server/authz/permissions";
import { getActivePeriodContext } from "@/server/context/active-period";

export const dynamic = "force-dynamic";

type GraduationTab = "promotion" | "rollover" | "graduation" | "transfers";

function resolveTab(raw?: string): GraduationTab {
  if (raw === "rollover" || raw === "graduation" || raw === "transfers") {
    return raw;
  }
  return "promotion";
}

export default async function GraduationPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; yearId?: string; classId?: string }>;
}): Promise<React.JSX.Element> {
  const ctx = await requirePagePermission([
    PERMISSIONS.PROMOTION_PROPOSE,
    PERMISSIONS.PROMOTION_FINALIZE,
    PERMISSIONS.GRADUATION_MANAGE,
  ]);
  const query = await searchParams;
  const periodCtx = await getActivePeriodContext(ctx.schoolId);

  const targetYearId = query.yearId ?? periodCtx.activeAcademicYear?.id;
  if (!targetYearId) {
    return (
      <div className="space-y-6">
        <PortalPageHeader
          title="Kenaikan Kelas & Kelulusan"
          description="Kelola usulan kenaikan kelas, rollover tahun ajaran, kelulusan/STTB/SKL, alumni, dan mutasi siswa."
        />
        <EmptyState
          icon={<GraduationCap className="size-6" />}
          title="Belum ada tahun ajaran terdaftar"
          description="Buat atau aktifkan tahun ajaran di Wizard Setup terlebih dahulu."
          action={<Button render={<Link href="/app/setup" />}>Buka Wizard Setup</Button>}
        />
      </div>
    );
  }

  const canFinalizePromotion = hasPermission(ctx, PERMISSIONS.PROMOTION_FINALIZE);
  const canManageGraduation = hasPermission(ctx, PERMISSIONS.GRADUATION_MANAGE);
  const canAccessAll =
    canFinalizePromotion ||
    canManageGraduation ||
    hasPermission(ctx, PERMISSIONS.ALL);

  const activeTab = resolveTab(query.tab);
  const data = await getGraduationWorkspaceData({
    schoolId: ctx.schoolId,
    academicYearId: targetYearId,
    selectedClassId: query.classId,
    activeTab,
    canAccessAll,
    homeroomClassGroupIds: ctx.homeroomClassGroupIds ?? [],
  });

  return (
    <div className="space-y-6">
      <PortalPageHeader
        title="Kenaikan Kelas, Kelulusan & Mutasi"
        description={`${data.school.name} — Pengelolaan akhir tahun ajaran, rollover, penerbitan STTB/SKL ber-QR, dan tracer study alumni.`}
      />
      <GraduationWorkspace
        data={data}
        activeTab={activeTab}
        canFinalizePromotion={canFinalizePromotion}
        canManageGraduation={canManageGraduation}
      />
    </div>
  );
}
