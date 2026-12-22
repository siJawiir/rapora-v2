"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { filterPortalNav, isNavItemActive } from "@/config/navigation";
import { cn } from "@/lib/utils";
import { useUiPreferencesStore } from "@/stores/ui-preferences-store";

interface GuardianBottomNavProps {
  portalMode: "guardian" | "student";
  permissions: readonly string[];
  userId: string;
}

export function GuardianBottomNav({
  portalMode,
  permissions,
  userId,
}: GuardianBottomNavProps): React.JSX.Element {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryStudentId = searchParams.get("studentId");
  const persistedStudentId = useUiPreferencesStore(
    (s) => s.portalStudentIdByUser[userId]
  );
  const setPortalStudentId = useUiPreferencesStore(
    (s) => s.setPortalStudentId
  );

  useEffect(() => {
    if (queryStudentId && queryStudentId !== persistedStudentId) {
      setPortalStudentId(userId, queryStudentId);
    }
  }, [queryStudentId, persistedStudentId, setPortalStudentId, userId]);

  const activeStudentId = queryStudentId ?? persistedStudentId ?? null;
  const navItems = filterPortalNav(permissions, portalMode === "student");

  function buildHref(baseHref: string): string {
    if (!activeStudentId) return baseHref;
    const sep = baseHref.includes("?") ? "&" : "?";
    return `${baseHref}${sep}studentId=${encodeURIComponent(activeStudentId)}`;
  }

  return (
    <nav
      aria-label={
        portalMode === "student"
          ? "Navigasi Portal Siswa"
          : "Navigasi Portal Wali"
      }
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border/80 bg-card/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-md"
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
              href={buildHref(item.href)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 py-1 text-[11px] font-medium transition-colors",
                active
                  ? "font-semibold text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <span
                className={cn(
                  "flex items-center justify-center rounded-full px-3 py-1 transition-colors",
                  active && "bg-primary/12"
                )}
              >
                <Icon className="size-4.5" />
              </span>
              <span className="max-w-full truncate px-0.5">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
