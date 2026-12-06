"use client";

import { ChevronDown } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { PortalNavLink } from "@/components/portal/portal-nav-link";
import { filterNavGroups, isNavItemActive } from "@/config/navigation";
import { cn } from "@/lib/utils";
import { useSchoolContext } from "@/providers/school-provider";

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
  const [closedGroups, setClosedGroups] = useState<Record<string, boolean>>({});
  const groups = filterNavGroups(permissions);

  function toggleGroup(id: string): void {
    setClosedGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  return (
    <nav className="space-y-4 px-2.5 py-3" aria-label="Navigasi Portal Staf">
      {groups.map((group) => {
        const isClosed = closedGroups[group.id] && !collapsed;

        return (
          <div key={group.id} className="space-y-1">
            {!collapsed && (
              <button
                type="button"
                onClick={() => {
                  toggleGroup(group.id);
                }}
                className="flex w-full items-center justify-between rounded-md px-2.5 py-1 text-xs font-medium tracking-[0.06em] text-muted-foreground uppercase transition-colors hover:text-foreground"
              >
                <span className="truncate">{group.label}</span>
                <ChevronDown
                  className={cn(
                    "size-3.5 transition-transform duration-150",
                    isClosed && "-rotate-90"
                  )}
                />
              </button>
            )}

            {!isClosed && (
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
            )}
          </div>
        );
      })}
    </nav>
  );
}
