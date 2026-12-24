"use client";

import { ChevronsLeft, ChevronsRight, ExternalLink } from "lucide-react";
import Link from "next/link";
import { PortalMobileSidebar } from "@/components/portal/portal-mobile-sidebar";
import { PortalNavList } from "@/components/portal/portal-nav-list";
import { Scrollable } from "@/components/ui/scrollable";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn, getInitials } from "@/lib/utils";
import { useSchoolContext } from "@/providers/school-provider";
import { useSidebarStore } from "@/stores/sidebar-store";

export function PortalSidebar(): React.JSX.Element {
  const isCollapsed = useSidebarStore((s) => s.isCollapsed);
  const toggle = useSidebarStore((s) => s.toggle);
  const { schoolName, userRole } = useSchoolContext();

  const portalLink = (
    <Link
      href="/portal"
      className={cn(
        "flex h-9 items-center rounded-full border border-border bg-background px-3.5 text-[13px] font-medium text-foreground transition-colors hover:bg-muted/70",
        isCollapsed ? "justify-center px-0" : "justify-between"
      )}
    >
      {!isCollapsed && <span className="truncate">Portal Ortu/Siswa</span>}
      <ExternalLink className="size-3.5 shrink-0 text-muted-foreground" />
    </Link>
  );

  return (
    <>
      <aside
        className={cn(
          "sticky top-0 z-40 hidden h-screen shrink-0 flex-col border-r border-border bg-card text-foreground transition-all duration-200 lg:flex print:hidden",
          isCollapsed ? "w-16" : "w-60"
        )}
      >
        <button
          type="button"
          onClick={toggle}
          aria-label={isCollapsed ? "Perluas Sidebar" : "Ciutkan Sidebar"}
          title={isCollapsed ? "Perluas Menu" : "Sembunyikan Menu"}
          className="absolute top-2 -right-4 z-40 hidden h-12 w-4 cursor-pointer items-center justify-center rounded-r-lg border border-l-0 border-border bg-card text-muted-foreground shadow-2xs transition-colors outline-none hover:bg-muted/60 hover:text-foreground lg:flex"
        >
          {isCollapsed ? (
            <ChevronsRight className="size-3 stroke-[2.5]" />
          ) : (
            <ChevronsLeft className="size-3 stroke-[2.5]" />
          )}
        </button>

        <div
          className={cn(
            "flex h-14 shrink-0 items-center border-b border-border",
            isCollapsed ? "justify-center px-2" : "px-4"
          )}
        >
          <Link
            href="/app"
            className={cn(
              "flex min-w-0 items-center gap-2.5",
              isCollapsed && "justify-center"
            )}
          >
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-solid text-xs font-bold text-white shadow-2xs">
              {getInitials(schoolName) || "R2"}
            </span>
            {isCollapsed ? null : (
              <span className="min-w-0">
                <span className="block truncate text-[13px] font-semibold tracking-tight text-foreground">
                  {schoolName}
                </span>
                <span
                  title={userRole}
                  className="block truncate text-[11px] text-muted-foreground"
                >
                  {userRole}
                </span>
              </span>
            )}
          </Link>
        </div>

        <Scrollable className="min-h-0 flex-1">
          <PortalNavList collapsed={isCollapsed} />
        </Scrollable>

        <div className="shrink-0 border-t border-border p-2.5">
          {isCollapsed ? (
            <Tooltip>
              <TooltipTrigger render={portalLink} />
              <TooltipContent side="right" sideOffset={10}>
                Portal Ortu &amp; Siswa
              </TooltipContent>
            </Tooltip>
          ) : (
            portalLink
          )}
        </div>
      </aside>

      <PortalMobileSidebar />
    </>
  );
}
