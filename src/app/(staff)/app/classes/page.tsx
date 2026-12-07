import { redirect } from "next/navigation";
import { PortalPageHeader } from "@/components/portal/portal-page-header";
import { Badge } from "@/components/ui/badge";
import { hasAnyPermission } from "@/config/navigation";
import { ClassesGrid } from "@/features/classes/components/classes-grid";
import { getClassesPageData } from "@/features/classes/repositories/class.repository";
import { requirePagePermission } from "@/server/authz/guards";
import { PERMISSIONS } from "@/server/authz/permissions";
import { getActivePeriodContext } from "@/server/context/active-period";

export const dynamic = "force-dynamic";

export default async function ClassesPage(): Promise<React.JSX.Element> {
  const ctx = await requirePagePermission([
    PERMISSIONS.CLASS_READ,
    PERMISSIONS.CLASS_MANAGE,
  ]);

  const canManage = hasAnyPermission(ctx.permissions, [
    PERMISSIONS.CLASS_MANAGE,
  ]);

  const periodCtx = await getActivePeriodContext(ctx.schoolId);
  if (!periodCtx.activeAcademicYear) {
    redirect("/app/settings/academic-years");
  }

  const data = await getClassesPageData(
    ctx.schoolId,
    periodCtx.activeAcademicYear.id
  );

  const description = canManage
    ? `Kelola rombel, wali kelas, anggota siswa, dan penugasan guru pada Tahun Ajaran ${periodCtx.activeAcademicYear.name}.`
    : `Lihat daftar rombel, wali kelas, anggota siswa, dan guru mapel pada Tahun Ajaran ${periodCtx.activeAcademicYear.name}.`;

  return (
    <div className="space-y-6">
      <PortalPageHeader
        title="Rombongan Belajar (Kelas)"
        description={description}
        badge={
          <Badge variant="default">{data.classGroups.length} Rombel</Badge>
        }
      />

      <ClassesGrid
        academicYearId={periodCtx.activeAcademicYear.id}
        canManage={canManage}
        classGroups={data.classGroups.map((cg) => ({
          id: cg.id,
          name: cg.name,
          program: cg.program,
          capacity: cg.capacity,
          gradeLevel: cg.gradeLevel,
          homeroomStaff: cg.homeroomStaff,
          studentCount: cg._count.enrollments,
          assignmentCount: cg._count.teachingAssignments,
        }))}
        gradeLevels={data.gradeLevels}
        staffList={data.staffList}
      />
    </div>
  );
}
