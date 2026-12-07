import { PortalPageHeader } from "@/components/portal/portal-page-header";
import { Badge } from "@/components/ui/badge";
import { hasAnyPermission } from "@/config/navigation";
import { StaffTable } from "@/features/staff/components/staff-table";
import { getStaffList } from "@/features/staff/repositories/staff.repository";
import { requirePagePermission } from "@/server/authz/guards";
import { PERMISSIONS } from "@/server/authz/permissions";

export const dynamic = "force-dynamic";

export default async function StaffPage(): Promise<React.JSX.Element> {
  const ctx = await requirePagePermission([
    PERMISSIONS.STAFF_READ,
    PERMISSIONS.STAFF_MANAGE,
  ]);

  const canManage = hasAnyPermission(ctx.permissions, [
    PERMISSIONS.STAFF_MANAGE,
  ]);
  const canManageUsers = hasAnyPermission(ctx.permissions, [
    PERMISSIONS.USERS_MANAGE,
  ]);

  const rows = await getStaffList(ctx.schoolId);

  const description = canManage
    ? "Kelola profil pendidik, tenaga kependidikan, serta tautan akun undangan."
    : "Lihat direktori pendidik dan tenaga kependidikan. Perubahan data kepegawaian dilakukan oleh Admin Sekolah atau Tata Usaha.";

  return (
    <div className="space-y-6">
      <PortalPageHeader
        title="Data Guru & Staf"
        description={description}
        badge={<Badge variant="default">{rows.length} Staf</Badge>}
      />

      <StaffTable
        rows={rows}
        canManage={canManage}
        canManageUsers={canManageUsers}
      />
    </div>
  );
}
