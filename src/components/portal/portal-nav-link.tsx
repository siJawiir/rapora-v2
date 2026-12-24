"use client";

import Link from "next/link";
import { NavLinkPendingIcon } from "@/components/portal/nav-link-pending-icon";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { NavItem } from "@/config/navigation";
import { cn } from "@/lib/utils";

interface PortalNavLinkProps {
  item: NavItem;
  active: boolean;
  collapsed?: boolean;
  onNavigate?: () => void;
}

export function PortalNavLink({
  item,
  active,
  collapsed = false,
  onNavigate,
}: PortalNavLinkProps): React.JSX.Element {
  const linkNode = (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group flex items-center gap-2.5 rounded-full px-3.5 py-2 text-[13px] transition-all",
        collapsed && "justify-center px-0 py-2.5",
        active
          ? "bg-primary/12 font-semibold text-primary shadow-2xs dark:bg-primary/20"
          : "font-medium text-muted-foreground hover:bg-muted/70 hover:text-foreground"
      )}
    >
      <NavLinkPendingIcon icon={item.icon} />
      {!collapsed ? <span className="truncate">{item.label}</span> : null}
    </Link>
  );

  if (!collapsed) {
    return linkNode;
  }

  return (
    <Tooltip>
      <TooltipTrigger render={linkNode} />
      <TooltipContent side="right" sideOffset={10}>
        {item.label}
      </TooltipContent>
    </Tooltip>
  );
}
