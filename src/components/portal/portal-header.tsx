"use client";

import { Menu } from "lucide-react";
import { NotificationBell } from "@/components/portal/notification-bell";
import { PeriodSwitcher } from "@/components/portal/period-switcher";
import { PortalUserMenu } from "@/components/portal/portal-user-menu";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Button } from "@/components/ui/button";
import { useSidebarStore } from "@/stores/sidebar-store";

export function PortalHeader(): React.JSX.Element {
  const toggleMobile = useSidebarStore((s) => s.toggleMobile);

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-border bg-card/90 px-3 backdrop-blur-md sm:gap-3 sm:px-6 lg:pl-7 print:hidden">
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="icon-header"
          onClick={toggleMobile}
          aria-label="Menu Navigasi"
          className="bg-card lg:hidden"
        >
          <Menu className="size-4" />
        </Button>

        <PeriodSwitcher />
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <ThemeToggle variant="icon" />
        <NotificationBell />
        <PortalUserMenu />
      </div>
    </header>
  );
}
