"use client";

import { ChevronDown } from "lucide-react";
import { usePathname } from "next/navigation";
import { PortalNavLink } from "@/components/portal/portal-nav-link";
import { filterNavGroups, isNavItemActive } from "@/config/navigation";
import { cn } from "@/lib/utils";
import { useSchoolContext } from "@/providers/school-provider";
import { useSidebarStore } from "@/stores/sidebar-store";

interface PortalNavListProps {
  collapsed?: boolean;
  onNavigate?: () => void;
}

export function PortalNavList({
  collapsed = false,
  onNavigate,
}: PortalNavListProps): React.JSX.Element {
  const pathname = usePathname();
  const { permissions } = useSchoolContext();
  const closedGroups = useSidebarStore((s) => s.closedGroups);
  const toggleGroup = useSidebarStore((s) => s.toggleGroup);
  const groups = filterNavGroups(permissions);

  return (
    <nav className="space-y-4 px-2.5 py-3" aria-label="Navigasi Portal Staf">
      {groups.map((group) => {
        const isClosed = closedGroups.includes(group.id) && !collapsed;

        return (
          <div key={group.id} className="space-y-1">
            {!collapsed ? (
              <button
                type="button"
                onClick={() => {
                  toggleGroup(group.id);
                }}
                className="flex w-full cursor-pointer items-center justify-between rounded-full px-3 py-1 text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase transition-colors hover:bg-muted/60 hover:text-foreground"
              >
                <span className="truncate">{group.label}</span>
                <ChevronDown
                  className={cn(
                    "size-3.5 transition-transform duration-150",
                    isClosed && "-rotate-90"
                  )}
                />
              </button>
            ) : null}

            {!isClosed ? (
              <div className="space-y-0.5">
                {group.items.map((item) => (
                  <PortalNavLink
                    key={item.href}
                    item={item}
                    active={isNavItemActive(pathname, item.href)}
                    collapsed={collapsed}
                    onNavigate={onNavigate}
                  />
                ))}
              </div>
            ) : null}
          </div>
        );
      })}
    </nav>
  );
}
