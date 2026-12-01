import { redirect } from "next/navigation";
import { PortalPageHeader } from "@/components/portal/portal-page-header";
import { Badge } from "@/components/ui/badge";
import { StaffTable } from "@/features/staff/components/staff-table";
import { getStaffList } from "@/features/staff/repositories/staff.repository";
import { getServerAuthContext } from "@/server/auth/session";

export const dynamic = "force-dynamic";

export default async function StaffPage(): Promise<React.JSX.Element> {
  const ctx = await getServerAuthContext();
  if (!ctx) redirect("/login");

  const rows = await getStaffList(ctx.schoolId);

  return (
    <div className="space-y-6">
      <PortalPageHeader
        title="Data Guru & Staf"
        description="Kelola profil pendidik, tenaga kependidikan, serta tautan akun undangan."
        badge={<Badge variant="default">{rows.length} Staf</Badge>}
      />

      <StaffTable rows={rows} />
    </div>
  );
}
