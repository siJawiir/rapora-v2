import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { PortalPageHeader } from "@/components/portal/portal-page-header";
import { Button } from "@/components/ui/button";
import type { EducationLevelValue } from "@/config/education-levels";
import { CurriculumTabs } from "@/features/settings/components/curriculum-tabs";
import { getCurriculumData } from "@/features/settings/repositories/settings.repository";
import { requirePagePermission } from "@/server/authz/guards";
import { PERMISSIONS } from "@/server/authz/permissions";
import { getActivePeriodContext } from "@/server/context/active-period";

export const dynamic = "force-dynamic";

export default async function CurriculumSettingsPage(): Promise<React.JSX.Element> {
  const ctx = await requirePagePermission([PERMISSIONS.CURRICULUM_MANAGE]);
  const periodCtx = await getActivePeriodContext(ctx.schoolId);
  const academicYear = periodCtx.activeAcademicYear;

  const data = await getCurriculumData(ctx.schoolId, academicYear?.id);

  const curriculumType =
    academicYear?.curriculumType === "KURIKULUM_2013"
      ? "KURIKULUM_2013"
      : "KURIKULUM_NASIONAL";

  return (
    <div className="space-y-6">
      <PortalPageHeader
        title="Kurikulum Tingkat, Mapel &amp; Bank TP/KD"
        description="Kelola struktur mapel per tingkat, KKTP/KKM, kebijakan nilai, dan Bank TP/KD standar sekolah."
        action={
          <Button
            variant="outline"
            size="sm"
            render={<Link href="/app/settings" />}
          >
            <ArrowLeft className="size-4" />
            <span>Pengaturan</span>
          </Button>
        }
      />

      <CurriculumTabs
        schoolLevel={ctx.school.level as EducationLevelValue}
        academicYearId={academicYear?.id ?? null}
        academicYearName={academicYear?.name ?? null}
        curriculumType={curriculumType}
        subjects={data.subjects}
        gradeLevels={data.gradeLevels.map((g) => ({
          id: g.id,
          name: g.name,
          phase: g.phase,
          classNames: g.classGroups.map((c) => c.name),
        }))}
        gradingPolicies={data.gradingPolicies.map((p) => ({
          id: p.id,
          name: p.name,
          curriculumType: p.curriculumType,
          scaleType: p.scaleType,
          defaultKktp: p.defaultKktp !== null ? Number(p.defaultKktp) : null,
        }))}
        gradeSubjects={data.gradeSubjects.map((gs) => ({
          id: gs.id,
          academicYearId: gs.academicYearId,
          gradeLevelId: gs.gradeLevelId,
          subjectId: gs.subjectId,
          subjectCode: gs.subject.code,
          subjectName: gs.subject.name,
          subjectKind: gs.subject.kind,
          gradingPolicyId: gs.gradingPolicyId,
          gradingPolicyName: gs.gradingPolicy.name,
          curriculumType: gs.curriculumType,
          kkm: gs.kkm !== null ? Number(gs.kkm) : null,
          weeklyHours: gs.weeklyHours,
          reportOrder: gs.reportOrder,
          isMandatory: gs.isMandatory,
        }))}
        objectives={data.objectives.map((o) => ({
          id: o.id,
          code: o.code,
          description: o.description,
          shortDescription: o.shortDescription,
          domain: o.domain,
          termType: o.termType,
          kktp: o.kktp !== null ? Number(o.kktp) : null,
          assessmentCount: o._count.assessmentObjectives,
          subject: o.subject,
          gradeLevel: o.gradeLevel,
        }))}
      />
    </div>
  );
}
