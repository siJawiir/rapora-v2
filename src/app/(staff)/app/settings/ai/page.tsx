import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { PortalPageHeader } from "@/components/portal/portal-page-header";
import { Button } from "@/components/ui/button";
import { AiSettingsPanel } from "@/features/settings/components/ai-settings-panel";
import { getAiSettingsWorkspaceData } from "@/features/settings/repositories/ai-settings.repository";
import { requirePagePermission } from "@/server/authz/guards";
import { PERMISSIONS } from "@/server/authz/permissions";

export const dynamic = "force-dynamic";

export default async function AiSettingsPage(): Promise<React.JSX.Element> {
  const ctx = await requirePagePermission([
    PERMISSIONS.AI_MANAGE,
    PERMISSIONS.SETTINGS_MANAGE,
    PERMISSIONS.SCHOOL_MANAGE,
  ]);
  const data = await getAiSettingsWorkspaceData(ctx.schoolId);

  return (
    <div className="space-y-6">
      <div>
        <Button
          variant="ghost"
          size="sm"
          render={<Link href="/app/settings" />}
        >
          <ArrowLeft className="size-4" />
          <span>Pengaturan</span>
        </Button>
      </div>
      <PortalPageHeader
        title="Pengaturan & Kuota AI"
        description="Atur nada bahasa AI, kuota bulanan, dan pantau aktivitas model AI di sekolah Anda."
      />
      <AiSettingsPanel data={data} />
    </div>
  );
}
