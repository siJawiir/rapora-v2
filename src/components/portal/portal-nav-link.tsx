"use client";

import Link from "next/link";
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
  const Icon = item.icon;

  const linkNode = (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold transition-all duration-150",
        collapsed && "justify-center px-0 py-2.5",
        active
          ? "bg-primary-solid text-white shadow-sm shadow-primary/20"
          : "text-muted-foreground hover:bg-muted/80 hover:text-foreground"
      )}
    >
      <Icon
        className={cn(
          "size-4 shrink-0 transition-transform duration-150",
          !active && "group-hover:scale-105"
        )}
      />
      {!collapsed && <span className="truncate">{item.label}</span>}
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
