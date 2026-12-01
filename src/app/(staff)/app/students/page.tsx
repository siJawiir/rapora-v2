import { redirect } from "next/navigation";
import { PortalPageHeader } from "@/components/portal/portal-page-header";
import { Badge } from "@/components/ui/badge";
import { StudentsTable } from "@/features/students/components/students-table";
import { getStudentsList } from "@/features/students/repositories/student.repository";
import { getServerAuthContext } from "@/server/auth/session";
import { getActivePeriodContext } from "@/server/context/active-period";

export const dynamic = "force-dynamic";

export default async function StudentsPage(): Promise<React.JSX.Element> {
  const ctx = await getServerAuthContext();
  if (!ctx) redirect("/login");

  const periodCtx = await getActivePeriodContext(ctx.schoolId);
  const rows = await getStudentsList(
    ctx.schoolId,
    periodCtx.activeAcademicYear?.id
  );

  return (
    <div className="space-y-6">
      <PortalPageHeader
        title="Data Siswa & Wali Murid"
        description="Kelola biodata siswa, relasi multi-wali (ayah/ibu/wali & kakak-adik), serta penempatan kelas."
        badge={<Badge variant="default">{rows.length} Siswa</Badge>}
      />

      <StudentsTable rows={rows} />
    </div>
  );
}
