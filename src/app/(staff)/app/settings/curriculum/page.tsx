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

  const [data, periodCtx] = await Promise.all([
    getCurriculumData(ctx.schoolId),
    getActivePeriodContext(ctx.schoolId),
  ]);

  const curriculumType =
    periodCtx.activeAcademicYear?.curriculumType === "KURIKULUM_2013"
      ? "KURIKULUM_2013"
      : "KURIKULUM_NASIONAL";

  return (
    <div className="space-y-6">
      <PortalPageHeader
        title="Master Mapel, Kebijakan Nilai & Bank TP/KD"
        description="Kelola mata pelajaran sekolah, KKTP/KKM, dan bank Tujuan Pembelajaran / Kompetensi Dasar."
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
        curriculumType={curriculumType}
        subjects={data.subjects}
        gradeLevels={data.gradeLevels}
        gradingPolicies={data.gradingPolicies.map((p) => ({
          id: p.id,
          name: p.name,
          curriculumType: p.curriculumType,
          scaleType: p.scaleType,
          defaultKktp: p.defaultKktp !== null ? Number(p.defaultKktp) : null,
        }))}
        objectives={data.objectives.map((o) => ({
          id: o.id,
          code: o.code,
          description: o.description,
          domain: o.domain,
          termType: o.termType,
          kktp: o.kktp !== null ? Number(o.kktp) : null,
          subject: o.subject,
          gradeLevel: o.gradeLevel,
        }))}
      />
    </div>
  );
}
