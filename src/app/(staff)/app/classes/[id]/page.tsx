import { notFound } from "next/navigation";
import { hasAnyPermission } from "@/config/navigation";
import { ClassDetailHeader } from "@/features/classes/components/class-detail-header";
import { ClassDetailTabs } from "@/features/classes/components/class-detail-tabs";
import { getClassDetailData } from "@/features/classes/repositories/class.repository";
import { requirePagePermission } from "@/server/authz/guards";
import { PERMISSIONS } from "@/server/authz/permissions";

export const dynamic = "force-dynamic";

export default async function ClassDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<React.JSX.Element> {
  const ctx = await requirePagePermission([
    PERMISSIONS.CLASS_READ,
    PERMISSIONS.CLASS_MANAGE,
  ]);

  const canManage = hasAnyPermission(ctx.permissions, [
    PERMISSIONS.CLASS_MANAGE,
  ]);

  const { id } = await params;
  const data = await getClassDetailData(ctx.schoolId, id);
  if (!data) notFound();

  const { classGroup } = data;
  const maleCount = classGroup.enrollments.filter(
    (e) => e.student.gender === "L"
  ).length;
  const femaleCount = classGroup.enrollments.length - maleCount;

  return (
    <div className="space-y-4">
      <ClassDetailHeader
        academicYearId={classGroup.academicYear.id}
        academicYearName={classGroup.academicYear.name}
        classGroup={{
          id: classGroup.id,
          name: classGroup.name,
          program: classGroup.program,
          capacity: classGroup.capacity,
          gradeLevel: classGroup.gradeLevel,
          homeroomStaff: classGroup.homeroomStaff,
          studentCount: classGroup.enrollments.length,
          assignmentCount: classGroup.teachingAssignments.length,
        }}
        maleCount={maleCount}
        femaleCount={femaleCount}
        totalSubjects={data.subjects.length}
        availableStudentCount={data.availableStudents.length}
        canManage={canManage}
        gradeLevels={data.gradeLevels}
        staffList={data.staffList}
      />

      <ClassDetailTabs
        classGroupId={classGroup.id}
        gradeLevelName={classGroup.gradeLevel.name}
        canManage={canManage}
        homeroomStaffName={classGroup.homeroomStaff?.fullName ?? null}
        enrollments={classGroup.enrollments}
        availableStudents={data.availableStudents}
        assignments={classGroup.teachingAssignments}
        subjects={data.subjects}
        staffList={data.staffList}
      />
    </div>
  );
}
