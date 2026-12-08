"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { filterBottomNav, isNavItemActive } from "@/config/navigation";
import { cn } from "@/lib/utils";
import { useSchoolContext } from "@/providers/school-provider";

export function PortalMobileBottomNav(): React.JSX.Element {
  const pathname = usePathname();
  const { permissions } = useSchoolContext();
  const items = filterBottomNav(permissions);

  return (
    <nav
      aria-label="Navigasi Cepat Bawah"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden print:hidden"
    >
      <div
        className="mx-auto grid h-16 max-w-lg items-center px-1"
        style={{
          gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))`,
        }}
      >
        {items.map((item) => {
          const active = isNavItemActive(pathname, item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex flex-col items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-medium transition-colors",
                active
                  ? "font-semibold text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="size-4.5" />
              <span className="max-w-full truncate px-0.5">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
