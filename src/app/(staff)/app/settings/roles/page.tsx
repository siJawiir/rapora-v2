import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { PortalPageHeader } from "@/components/portal/portal-page-header";
import { Button } from "@/components/ui/button";
import { RolesManager } from "@/features/settings/components/roles-manager";
import { resolveEffectiveSchoolRoles } from "@/features/settings/repositories/roles.repository";
import { requirePagePermission } from "@/server/authz/guards";
import { PERMISSIONS } from "@/server/authz/permissions";

export const dynamic = "force-dynamic";

export default async function RolesSettingsPage(): Promise<React.JSX.Element> {
  const ctx = await requirePagePermission([PERMISSIONS.ROLES_MANAGE]);
  const roles = await resolveEffectiveSchoolRoles(ctx.schoolId);

  return (
    <div className="space-y-6">
      <PortalPageHeader
        title="Peran & Hak Akses"
        description="Atur hak akses tiap peran atau buat peran khusus untuk kebutuhan sekolah Anda."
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

      <RolesManager roles={roles} />
    </div>
  );
}
