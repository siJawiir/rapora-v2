import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { PortalPageHeader } from "@/components/portal/portal-page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ClassDetailTabs } from "@/features/classes/components/class-detail-tabs";
import { getClassDetailData } from "@/features/classes/repositories/class.repository";
import { getServerAuthContext } from "@/server/auth/session";

export const dynamic = "force-dynamic";

export default async function ClassDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<React.JSX.Element> {
  const ctx = await getServerAuthContext();
  if (!ctx) redirect("/login");

  const { id } = await params;
  const data = await getClassDetailData(ctx.schoolId, id);
  if (!data) notFound();

  const { classGroup } = data;

  return (
    <div className="space-y-6">
      <PortalPageHeader
        title={`Rombel ${classGroup.name}`}
        description={`${classGroup.gradeLevel.name} (Fase ${classGroup.gradeLevel.phase}) · Tahun Ajaran ${classGroup.academicYear.name} · Wali Kelas: ${classGroup.homeroomStaff?.fullName ?? "Belum ditetapkan"}`}
        badge={
          <Badge variant="default">
            {classGroup.enrollments.length} Siswa
          </Badge>
        }
        action={
          <Button
            variant="outline"
            size="sm"
            render={<Link href="/app/classes" />}
          >
            <ArrowLeft className="size-4" />
            <span>Daftar Rombel</span>
          </Button>
        }
      />

      <ClassDetailTabs
        classGroupId={classGroup.id}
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
