import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { PortalPageHeader } from "@/components/portal/portal-page-header";
import {
  SETTINGS_HUB_PERMISSIONS,
  filterSettingsNav,
} from "@/config/navigation";
import { requirePagePermission } from "@/server/authz/guards";

export const dynamic = "force-dynamic";

export default async function SettingsHubPage(): Promise<React.JSX.Element> {
  const ctx = await requirePagePermission(SETTINGS_HUB_PERMISSIONS);
  const items = filterSettingsNav(ctx.permissions);

  return (
    <div className="space-y-6">
      <PortalPageHeader
        title="Pengaturan Sekolah"
        description={`Pusat konfigurasi ${ctx.school.name} sesuai hak akses peran Anda.`}
      />

      <div className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="group flex flex-col justify-between bg-card p-6 transition-colors hover:bg-muted/35"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Icon className="size-4 text-muted-foreground" />
                  <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                </div>
                <h2 className="mt-4 text-base font-semibold tracking-tight text-foreground">
                  {item.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
