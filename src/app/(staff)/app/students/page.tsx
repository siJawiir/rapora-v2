import { PortalPageHeader } from "@/components/portal/portal-page-header";
import { Badge } from "@/components/ui/badge";
import { hasAnyPermission } from "@/config/navigation";
import { StudentsTable } from "@/features/students/components/students-table";
import { getStudentsList } from "@/features/students/repositories/student.repository";
import { requirePagePermission } from "@/server/authz/guards";
import { PERMISSIONS } from "@/server/authz/permissions";
import { getActivePeriodContext } from "@/server/context/active-period";

export const dynamic = "force-dynamic";

export default async function StudentsPage(): Promise<React.JSX.Element> {
  const ctx = await requirePagePermission([
    PERMISSIONS.STUDENT_READ,
    PERMISSIONS.STUDENT_MANAGE,
  ]);

  const canManage = hasAnyPermission(ctx.permissions, [
    PERMISSIONS.STUDENT_MANAGE,
  ]);
  const canManageUsers = hasAnyPermission(ctx.permissions, [
    PERMISSIONS.USERS_MANAGE,
  ]);

  const periodCtx = await getActivePeriodContext(ctx.schoolId);
  const rows = await getStudentsList(
    ctx.schoolId,
    periodCtx.activeAcademicYear?.id
  );

  const description = canManage
    ? "Kelola biodata siswa, relasi multi-wali (ayah/ibu/wali & kakak-adik), serta penempatan kelas."
    : "Lihat biodata siswa, kontak wali murid, dan riwayat rombel. Perubahan data induk dilakukan oleh Admin Sekolah atau Tata Usaha.";

  return (
    <div className="space-y-6">
      <PortalPageHeader
        title="Data Siswa & Wali Murid"
        description={description}
        badge={<Badge variant="default">{rows.length} Siswa</Badge>}
      />

      <StudentsTable
        rows={rows}
        canManage={canManage}
        canManageUsers={canManageUsers}
      />
    </div>
  );
}
