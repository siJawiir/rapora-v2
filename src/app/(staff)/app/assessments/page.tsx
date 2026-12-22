import { ClipboardList } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/feedback/empty-state";
import { PortalPageHeader } from "@/components/portal/portal-page-header";
import { Button } from "@/components/ui/button";
import { AssessmentsWorkspace } from "@/features/assessment/components/assessments-workspace";
import {
  getCocurricularPageData,
  getExtracurricularPageData,
} from "@/features/assessment/repositories/activities.repository";
import {
  getAccessibleTeachingAssignments,
  getGradebookPayload,
} from "@/features/assessment/repositories/gradebook.repository";
import type {
  AssessmentAssignmentOption,
  CocurricularPageData,
  ExtracurricularPageData,
  GradebookPayload,
} from "@/features/assessment/types/assessment.types";
import { requirePagePermission } from "@/server/authz/guards";
import {
  canWriteTeachingAssignment,
  hasPermission,
  PERMISSIONS,
} from "@/server/authz/permissions";
import { getActivePeriodContext } from "@/server/context/active-period";

export const dynamic = "force-dynamic";

function resolveTab(
  raw?: string
): "gradebook" | "cocurricular" | "extracurricular" {
  if (raw === "cocurricular") return "cocurricular";
  if (raw === "extracurricular") return "extracurricular";
  return "gradebook";
}

const EMPTY_COCURRICULAR: CocurricularPageData = {
  activities: [],
  activeActivity: null,
  classGroups: [],
  activeClassGroup: null,
  dimensions: [],
  students: [],
};

const EMPTY_EXTRACURRICULAR: ExtracurricularPageData = {
  extracurriculars: [],
  activeExtracurricular: null,
  staffList: [],
  members: [],
  availableStudents: [],
};

export default async function AssessmentsPage({
  searchParams,
}: {
  searchParams: Promise<{
    tab?: string;
    assignmentId?: string;
    activityId?: string;
    classId?: string;
    extraId?: string;
  }>;
}): Promise<React.JSX.Element> {
  const ctx = await requirePagePermission([
    PERMISSIONS.ASSESSMENT_READ,
    PERMISSIONS.ASSESSMENT_WRITE_OWN,
    PERMISSIONS.ASSESSMENT_MANAGE,
    PERMISSIONS.COCURRICULAR_MANAGE,
    PERMISSIONS.EXTRACURRICULAR_MANAGE,
  ]);
  const query = await searchParams;
  const periodCtx = await getActivePeriodContext(ctx.schoolId);

  if (!periodCtx.activeAcademicYear || !periodCtx.activeTerm) {
    return (
      <div className="space-y-6">
        <PortalPageHeader
          title="Asesmen, Gradebook & Kokurikuler"
          description="Atur tahun ajaran dan semester terlebih dahulu sebelum mengisi nilai."
        />
        <EmptyState
          icon={<ClipboardList className="size-6" />}
          title="Belum ada tahun ajaran atau semester aktif"
          description="Buka Wizard Setup atau Pengaturan Tahun Ajaran untuk mengaktifkan semester berjalan."
          action={
            <Button render={<Link href="/app/setup" />}>Buka Wizard Setup</Button>
          }
        />
      </div>
    );
  }

  const academicYear = periodCtx.activeAcademicYear;
  const activeTerm = periodCtx.activeTerm;
  const activeTab = resolveTab(query.tab);
  const canViewAllAssignments = hasPermission(ctx, PERMISSIONS.ASSESSMENT_MANAGE);

  let assignments: AssessmentAssignmentOption[] = [];
  let gradebook: GradebookPayload | null = null;
  let cocurricular: CocurricularPageData = EMPTY_COCURRICULAR;
  let extracurricular: ExtracurricularPageData = EMPTY_EXTRACURRICULAR;
  let selectedAssignment: AssessmentAssignmentOption | null = null;

  if (activeTab === "gradebook") {
    assignments = await getAccessibleTeachingAssignments({
      schoolId: ctx.schoolId,
      academicYearId: academicYear.id,
      termId: activeTerm.id,
      staffId: ctx.staffId,
      canViewAll: canViewAllAssignments,
    });

    selectedAssignment =
      (query.assignmentId
        ? assignments.find((a) => a.id === query.assignmentId)
        : undefined) ??
      assignments.at(0) ??
      null;

    if (selectedAssignment) {
      gradebook = await getGradebookPayload({
        schoolId: ctx.schoolId,
        academicYearId: academicYear.id,
        termId: activeTerm.id,
        assignment: selectedAssignment,
        schoolLevel: ctx.school.level,
        writableAssignmentIds: canViewAllAssignments
          ? null
          : (ctx.teachingAssignmentIds ?? []),
        currentStaffId: ctx.staffId,
      });
    }
  } else if (activeTab === "cocurricular") {
    cocurricular = await getCocurricularPageData({
      schoolId: ctx.schoolId,
      academicYearId: academicYear.id,
      termId: activeTerm.id,
      isMadrasah: ctx.school.isMadrasah,
      selectedActivityId: query.activityId,
      selectedClassGroupId: query.classId,
    });
  } else {
    extracurricular = await getExtracurricularPageData({
      schoolId: ctx.schoolId,
      academicYearId: academicYear.id,
      termId: activeTerm.id,
      selectedExtracurricularId: query.extraId,
    });
  }

  const canWriteGradebook = selectedAssignment
    ? canWriteTeachingAssignment(ctx, selectedAssignment.id)
    : false;
  const canManageCocurricular =
    hasPermission(ctx, PERMISSIONS.COCURRICULAR_MANAGE) ||
    hasPermission(ctx, PERMISSIONS.ASSESSMENT_MANAGE);
  const canWriteCocurricular =
    canManageCocurricular || hasPermission(ctx, PERMISSIONS.ASSESSMENT_WRITE_OWN);
  const canManageExtracurricular =
    hasPermission(ctx, PERMISSIONS.EXTRACURRICULAR_MANAGE) ||
    hasPermission(ctx, PERMISSIONS.ASSESSMENT_MANAGE);
  const canWriteExtracurricular =
    canManageExtracurricular ||
    hasPermission(ctx, PERMISSIONS.ASSESSMENT_WRITE_OWN);

  return (
    <div className="space-y-6">
      <PortalPageHeader
        title="Penilaian"
        description={`Tahun Ajaran ${academicYear.name} · ${activeTerm.name}`}
      />

      <AssessmentsWorkspace
        activeTab={activeTab}
        academicYearId={academicYear.id}
        termId={activeTerm.id}
        isMadrasah={ctx.school.isMadrasah}
        assignments={assignments}
        gradebook={gradebook}
        cocurricular={cocurricular}
        extracurricular={extracurricular}
        hasExplicitAssignment={Boolean(query.assignmentId)}
        hasExplicitActivity={Boolean(query.activityId)}
        hasExplicitExtra={Boolean(query.extraId)}
        canWriteGradebook={canWriteGradebook}
        canManageCocurricular={canManageCocurricular}
        canWriteCocurricular={canWriteCocurricular}
        canManageExtracurricular={canManageExtracurricular}
        canWriteExtracurricular={canWriteExtracurricular}
      />
    </div>
  );
}
