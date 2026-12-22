"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NotificationBell } from "@/components/portal/notification-bell";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { filterPortalNav, isNavItemActive } from "@/config/navigation";
import { cn } from "@/lib/utils";

interface GuardianPortalShellProps {
  schoolName: string;
  activePeriodLabel: string;
  isStaffUser: boolean;
  portalMode: "guardian" | "student";
  permissions: readonly string[];
  children: React.ReactNode;
}

export function GuardianPortalShell({
  schoolName,
  activePeriodLabel,
  isStaffUser,
  portalMode,
  permissions,
  children,
}: GuardianPortalShellProps): React.JSX.Element {
  const pathname = usePathname();
  const navItems = filterPortalNav(permissions, portalMode === "student");

  return (
    <div className="brand-theme-scope flex min-h-dvh flex-col bg-background">
      <header className="sticky top-0 z-30 border-b border-border/70 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between gap-3 px-4">
          <Link href="/portal" className="flex min-w-0 items-center gap-2.5">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary-solid text-xs font-extrabold text-white shadow-xs">
              R2
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm leading-tight font-bold text-foreground">
                {schoolName}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {portalMode === "student" ? "Portal Siswa" : "Portal Orang Tua"}
              </p>
            </div>
          </Link>

          <div className="flex shrink-0 items-center gap-2">
            <Badge variant="secondary" className="hidden sm:inline-flex">
              {activePeriodLabel}
            </Badge>
            <ThemeToggle variant="icon" />
            <NotificationBell />
            {isStaffUser ? (
              <Button variant="outline" size="xs" render={<Link href="/app" />}>
                Area Guru
              </Button>
            ) : null}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 pb-24">
        {children}
      </main>

      <nav
        aria-label={portalMode === "student" ? "Navigasi Portal Siswa" : "Navigasi Portal Wali"}
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border/80 bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md"
      >
        <div
          className="mx-auto grid h-16 max-w-4xl items-center px-2"
          style={{
            gridTemplateColumns: `repeat(${navItems.length}, minmax(0, 1fr))`,
          }}
        >
          {navItems.map((item) => {
            const active = isNavItemActive(pathname, item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-semibold transition-colors",
                  active
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className="size-4.5" />
                <span className="max-w-full truncate px-0.5">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
