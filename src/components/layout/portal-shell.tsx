"use client";

import {
  CalendarCheck2,
  FileText,
  Home,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const PORTAL_NAV = [
  { label: "Beranda", href: "/portal", icon: Home },
  { label: "Rapor", href: "/portal/report-cards", icon: FileText },
  { label: "Kehadiran", href: "/portal/attendance", icon: CalendarCheck2 },
  { label: "Kebiasaan", href: "/portal/habits", icon: Sparkles },
  { label: "Pesan", href: "/portal/messages", icon: MessageCircle },
];

export function PortalShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b bg-card/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4">
          <Link href="/portal" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold">
              R2
            </div>
            <div>
              <p className="text-sm font-bold leading-tight">
                Portal Monitoring
              </p>
              <p className="text-xs text-muted-foreground">
                Orang Tua &amp; Siswa
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <Badge variant="success">2026/2027 · Ganjil</Badge>
            <Link
              href="/app"
              className="text-xs font-medium text-primary hover:underline"
            >
              Area Guru
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-6 pb-24">{children}</main>

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t bg-card/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-around px-2">
          {PORTAL_NAV.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex min-h-11 min-w-11 flex-col items-center justify-center gap-0.5 rounded-lg px-3 text-[11px] font-medium transition-colors",
                  active
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
