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
        "flex items-center rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:bg-slate-800",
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
          "sticky top-0 z-40 hidden h-screen shrink-0 flex-col border-r border-slate-200 bg-white text-slate-700 transition-all duration-200 lg:flex dark:border-slate-800 dark:bg-card dark:text-slate-300",
          isCollapsed ? "w-16" : "w-60"
        )}
      >
        <button
          type="button"
          onClick={toggle}
          aria-label={isCollapsed ? "Perluas Sidebar" : "Ciutkan Sidebar"}
          title={isCollapsed ? "Perluas Menu" : "Sembunyikan Menu"}
          className="absolute top-2 -right-4 z-40 hidden h-12 w-4 cursor-pointer items-center justify-center rounded-r-lg border border-l-0 border-slate-200 bg-white text-slate-500 shadow-xs transition-all outline-none hover:bg-slate-50 hover:text-primary lg:flex dark:border-slate-800 dark:bg-card dark:text-slate-400 dark:hover:bg-slate-800/80"
        >
          {isCollapsed ? (
            <ChevronsRight className="size-3 stroke-[2.75]" />
          ) : (
            <ChevronsLeft className="size-3 stroke-[2.75]" />
          )}
        </button>

        <div
          className={cn(
            "flex h-14 shrink-0 items-center border-b border-slate-100 dark:border-slate-800/80",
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
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary-solid text-xs font-extrabold text-white shadow-2xs">
              {getInitials(schoolName) || "R2"}
            </span>
            {isCollapsed ? null : (
              <span className="min-w-0">
                <span className="block truncate text-sm font-bold tracking-tight text-slate-900 dark:text-slate-100">
                  {schoolName}
                </span>
                <span className="block truncate text-xs font-medium text-slate-500 dark:text-slate-400">
                  {userRole}
                </span>
              </span>
            )}
          </Link>
        </div>

        <Scrollable className="min-h-0 flex-1">
          <PortalNavList collapsed={isCollapsed} />
        </Scrollable>

        <div className="shrink-0 border-t border-slate-100 p-2.5 dark:border-slate-800/80">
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
