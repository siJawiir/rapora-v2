import { notFound, redirect } from "next/navigation";
import { TeachingDetailHeader } from "@/features/teaching/components/teaching-detail-header";
import { TeachingDetailTabs } from "@/features/teaching/components/teaching-detail-tabs";
import { getTeachingAssignmentDetail } from "@/features/teaching/repositories/teaching-detail.repository";
import { requirePagePermission } from "@/server/authz/guards";
import {
  canCompileClassReport,
  canWriteTeachingAssignment,
  hasPermission,
  PERMISSIONS,
} from "@/server/authz/permissions";
import { getActivePeriodContext } from "@/server/context/active-period";

export const dynamic = "force-dynamic";

export default async function TeachingAssignmentDetailPage({
  params,
}: {
  params: Promise<{ assignmentId: string }>;
}): Promise<React.JSX.Element> {
  const ctx = await requirePagePermission([
    PERMISSIONS.ASSESSMENT_WRITE_OWN,
    PERMISSIONS.ASSESSMENT_READ,
    PERMISSIONS.ASSESSMENT_MANAGE,
    PERMISSIONS.REPORT_COMPILE_OWN,
  ]);
  const { assignmentId } = await params;
  const periodCtx = await getActivePeriodContext(ctx.schoolId);

  const detail = await getTeachingAssignmentDetail({
    schoolId: ctx.schoolId,
    assignmentId,
    termId: periodCtx.activeTerm?.id,
  });
  if (!detail) {
    notFound();
  }

  const isAllowed =
    hasPermission(ctx, PERMISSIONS.ASSESSMENT_MANAGE) ||
    hasPermission(ctx, PERMISSIONS.ASSESSMENT_READ) ||
    Boolean(ctx.teachingAssignmentIds?.includes(assignmentId)) ||
    Boolean(ctx.homeroomClassGroupIds?.includes(detail.classGroup.id));

  if (!isAllowed) {
    redirect("/app?denied=1");
  }

  const canManageObjectives = hasPermission(ctx, PERMISSIONS.CURRICULUM_MANAGE);
  const canWritePhotos =
    canWriteTeachingAssignment(ctx, assignmentId) ||
    canCompileClassReport(ctx, detail.classGroup.id);

  return (
    <div className="space-y-3.5 sm:space-y-5">
      <TeachingDetailHeader detail={detail} />
      <TeachingDetailTabs
        detail={detail}
        termId={periodCtx.activeTerm?.id ?? null}
        termName={periodCtx.activeTerm?.name ?? "Berjalan"}
        canManageObjectives={canManageObjectives}
        canWritePhotos={canWritePhotos}
      />
    </div>
  );
}
