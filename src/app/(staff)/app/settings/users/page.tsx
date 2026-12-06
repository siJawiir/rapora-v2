import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { PortalPageHeader } from "@/components/portal/portal-page-header";
import { Button } from "@/components/ui/button";
import { UsersSection } from "@/features/settings/components/users-section";
import { getUsersAndInvitationsData } from "@/features/settings/repositories/settings.repository";
import { requirePagePermission } from "@/server/authz/guards";
import { PERMISSIONS } from "@/server/authz/permissions";

export const dynamic = "force-dynamic";

export default async function UsersSettingsPage(): Promise<React.JSX.Element> {
  const ctx = await requirePagePermission([PERMISSIONS.USERS_MANAGE]);

  const data = await getUsersAndInvitationsData(ctx.schoolId);

  return (
    <div className="space-y-6">
      <PortalPageHeader
        title="Pengguna & Undangan Akun"
        description="Kelola anggota sekolah dan kirim undangan aktivasi untuk guru, wali murid, serta siswa."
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

      <UsersSection
        schoolName={ctx.school.name}
        roles={data.roles}
        memberships={data.memberships}
        invitations={data.invitations}
        unlinkedStaff={data.unlinkedStaff}
        unlinkedStudents={data.unlinkedStudents}
        unlinkedGuardians={data.unlinkedGuardians}
      />
    </div>
  );
}
