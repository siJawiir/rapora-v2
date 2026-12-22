"use client";

import { ExternalLink } from "lucide-react";
import Link from "next/link";
import { PortalNavList } from "@/components/portal/portal-nav-list";
import { Scrollable } from "@/components/ui/scrollable";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { getInitials } from "@/lib/utils";
import { useSchoolContext } from "@/providers/school-provider";
import { useSidebarStore } from "@/stores/sidebar-store";

export function PortalMobileSidebar(): React.JSX.Element {
  const isMobileOpen = useSidebarStore((s) => s.isMobileOpen);
  const setMobileOpen = useSidebarStore((s) => s.setMobileOpen);
  const { schoolName, userRole } = useSchoolContext();

  return (
    <Sheet open={isMobileOpen} onOpenChange={setMobileOpen}>
      <SheetContent
        side="left"
        className="flex w-72 flex-col gap-0 p-0 sm:max-w-72"
      >
        <SheetHeader className="border-b border-border/70 px-4 py-3.5 text-left">
          <div className="flex items-center gap-3 pr-6">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-solid text-xs font-extrabold text-white shadow-xs">
              {getInitials(schoolName) || "R2"}
            </span>
            <div className="min-w-0">
              <SheetTitle className="truncate text-sm font-bold">
                {schoolName}
              </SheetTitle>
              <SheetDescription className="truncate text-xs">
                {userRole}
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        <Scrollable className="min-h-0 flex-1">
          <PortalNavList onNavigate={() => { setMobileOpen(false); }} />
        </Scrollable>

        <div className="border-t border-border/70 p-3">
          <Link
            href="/portal"
            onClick={() => { setMobileOpen(false); }}
            className="flex h-10 items-center justify-between rounded-full border border-border bg-muted/40 px-4 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
          >
            <span>Portal Ortu &amp; Siswa</span>
            <ExternalLink className="size-3.5 text-muted-foreground" />
          </Link>
        </div>
      </SheetContent>
    </Sheet>
  );
}
