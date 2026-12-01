import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PortalPageHeader } from "@/components/portal/portal-page-header";
import { Button } from "@/components/ui/button";
import { AuditTableCard } from "@/features/settings/components/audit-table-card";
import { getAuditLogsData } from "@/features/settings/repositories/settings.repository";
import { getServerAuthContext } from "@/server/auth/session";

export const dynamic = "force-dynamic";

export default async function AuditLogsPage(): Promise<React.JSX.Element> {
  const ctx = await getServerAuthContext();
  if (!ctx) redirect("/login");

  const logs = await getAuditLogsData(ctx.schoolId);

  return (
    <div className="space-y-6">
      <PortalPageHeader
        title="Audit Log Aktivitas"
        description="50 catatan perubahan terbaru di sekolah Anda."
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

      <AuditTableCard logs={logs} />
    </div>
  );
}
