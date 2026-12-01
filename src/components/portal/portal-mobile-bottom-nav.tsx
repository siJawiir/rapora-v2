"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  STAFF_MOBILE_BOTTOM_NAV,
  isNavItemActive,
} from "@/config/navigation";
import { cn } from "@/lib/utils";

export function PortalMobileBottomNav(): React.JSX.Element {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navigasi Cepat Bawah"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border/80 bg-card/95 backdrop-blur-md lg:hidden"
    >
      <div className="mx-auto grid h-16 max-w-lg grid-cols-5 items-center px-1">
        {STAFF_MOBILE_BOTTOM_NAV.map((item) => {
          const active = isNavItemActive(pathname, item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-xs font-semibold transition-colors",
                active
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="size-4.5" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
