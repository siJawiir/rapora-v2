"use client";

import { Bell, Menu } from "lucide-react";
import Link from "next/link";
import { PeriodSwitcher } from "@/components/portal/period-switcher";
import { PortalUserMenu } from "@/components/portal/portal-user-menu";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Button } from "@/components/ui/button";
import { hasAnyPermission } from "@/config/navigation";
import { useSchoolContext } from "@/providers/school-provider";
import { PERMISSIONS } from "@/server/authz/permissions";
import { useSidebarStore } from "@/stores/sidebar-store";

const MESSAGE_PERMISSIONS = [
  PERMISSIONS.ANNOUNCEMENT_MANAGE,
  PERMISSIONS.MESSAGE_USE,
] as const;

export function PortalHeader(): React.JSX.Element {
  const toggleMobile = useSidebarStore((s) => s.toggleMobile);
  const { permissions } = useSchoolContext();
  const canUseMessages = hasAnyPermission(permissions, MESSAGE_PERMISSIONS);

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-border bg-card/95 px-3 backdrop-blur-md sm:gap-3 sm:px-6 lg:pl-7 print:hidden">
      <div className="flex min-w-0 items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          onClick={toggleMobile}
          aria-label="Menu Navigasi"
          className="size-9 rounded-lg border-border lg:hidden"
        >
          <Menu className="size-4" />
        </Button>

        <PeriodSwitcher />
      </div>

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        <ThemeToggle variant="icon" className="hidden sm:inline-flex" />
        {canUseMessages && (
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Komunikasi & Notifikasi"
            className="rounded-lg"
            render={<Link href="/app/messages" />}
          >
            <Bell className="size-4" />
          </Button>
        )}
        <PortalUserMenu />
      </div>
    </header>
  );
}
