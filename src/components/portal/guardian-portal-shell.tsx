"use client";

import Link from "next/link";
import { Suspense } from "react";
import { GuardianBottomNav } from "@/components/portal/guardian-bottom-nav";
import { GuardianUserMenu } from "@/components/portal/guardian-user-menu";
import { NotificationBell } from "@/components/portal/notification-bell";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getInitials } from "@/lib/utils";

interface GuardianPortalShellProps {
  schoolName: string;
  activePeriodLabel: string;
  isStaffUser: boolean;
  portalMode: "guardian" | "student";
  permissions: readonly string[];
  userId: string;
  userName: string;
  userEmail: string;
  children: React.ReactNode;
}

export function GuardianPortalShell({
  schoolName,
  activePeriodLabel,
  isStaffUser,
  portalMode,
  permissions,
  userId,
  userName,
  userEmail,
  children,
}: GuardianPortalShellProps): React.JSX.Element {
  return (
    <div className="brand-theme-scope flex min-h-dvh flex-col bg-background">
      <header className="sticky top-0 z-30 border-b border-border/70 bg-card/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between gap-3 px-4">
          <Link href="/portal" className="flex min-w-0 items-center gap-2.5">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-solid text-xs font-extrabold text-white shadow-xs">
              {getInitials(schoolName) || "R2"}
            </div>
            <div className="min-w-0">
              <p className="truncate text-[13px] leading-tight font-bold text-foreground">
                {schoolName}
              </p>
              <p className="truncate text-[11px] text-muted-foreground">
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
              <Button variant="outline" size="header" render={<Link href="/app" />}>
                Area Guru
              </Button>
            ) : null}
            <GuardianUserMenu
              userName={userName}
              userEmail={userEmail}
              portalMode={portalMode}
            />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 pb-24">
        {children}
      </main>

      <Suspense fallback={null}>
        <GuardianBottomNav
          portalMode={portalMode}
          permissions={permissions}
          userId={userId}
        />
      </Suspense>
    </div>
  );
}
