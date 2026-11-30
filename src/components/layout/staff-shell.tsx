"use client";

import {
  BarChart3,
  Bell,
  BookOpenCheck,
  CalendarCheck2,
  ClipboardList,
  FileCheck2,
  GraduationCap,
  Home,
  Menu,
  MessageSquare,
  Moon,
  Search,
  Settings,
  Sparkles,
  Sun,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { useTheme } from "next-themes";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { PeriodSwitcher } from "@/components/shared/period-switcher";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface NavGroup {
  label: string;
  items: Array<{ label: string; href: string; icon: React.ComponentType<{ className?: string }> }>;
}

const STAFF_NAV_GROUPS: NavGroup[] = [
  {
    label: "Utama",
    items: [
      { label: "Beranda", href: "/app", icon: Home },
      { label: "Wizard Setup", href: "/app/setup", icon: Sparkles },
    ],
  },
  {
    label: "Kelas & Harian",
    items: [
      { label: "Kelas Saya", href: "/app/teaching", icon: BookOpenCheck },
      { label: "Absensi Harian", href: "/app/attendance", icon: CalendarCheck2 },
      { label: "Siswa & Rombel", href: "/app/students", icon: Users },
    ],
  },
  {
    label: "Penilaian & Rapor",
    items: [
      { label: "Asesmen & Gradebook", href: "/app/assessments", icon: ClipboardList },
      { label: "Rapor Digital", href: "/app/report-cards", icon: FileCheck2 },
    ],
  },
  {
    label: "Siklus Siswa",
    items: [
      { label: "Kenaikan & Kelulusan", href: "/app/graduation", icon: GraduationCap },
      { label: "SPMB (Siswa Baru)", href: "/app/admissions", icon: UserPlus },
    ],
  },
  {
    label: "Monitoring & Sistem",
    items: [
      { label: "Analitik & AI", href: "/app/analytics", icon: BarChart3 },
      { label: "Komunikasi", href: "/app/messages", icon: MessageSquare },
      { label: "Pengaturan", href: "/app/settings", icon: Settings },
    ],
  },
];

const MOBILE_BOTTOM_NAV = [
  { label: "Beranda", href: "/app", icon: Home },
  { label: "Kelas", href: "/app/teaching", icon: BookOpenCheck },
  { label: "Absensi", href: "/app/attendance", icon: CalendarCheck2 },
  { label: "Rapor", href: "/app/report-cards", icon: FileCheck2 },
  { label: "Pengaturan", href: "/app/settings", icon: Settings },
];

export function StaffShell({
  schoolName = "Raport Digital v2",
  roleLabel = "Admin Sekolah",
  children,
}: {
  schoolName?: string;
  roleLabel?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:border-r lg:bg-card">
        <div className="flex h-16 items-center gap-2.5 border-b px-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold">
            R2
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold leading-tight">
              {schoolName}
            </p>
            <p className="truncate text-xs text-muted-foreground">{roleLabel}</p>
          </div>
        </div>

        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
          {STAFF_NAV_GROUPS.map((group) => (
            <div key={group.label} className="space-y-1">
              <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                {group.label}
              </p>
              {group.items.map((item) => {
                const active =
                  pathname === item.href ||
                  (item.href !== "/app" && pathname.startsWith(`${item.href}/`));
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                      active
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:bg-accent hover:text-foreground"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="border-t p-3">
          <Link
            href="/portal"
            className="flex items-center justify-between rounded-lg bg-secondary/70 px-3 py-2 text-xs font-medium hover:bg-secondary"
          >
            <span>Lihat Portal Ortu/Siswa</span>
            <Badge variant="default">Portal</Badge>
          </Link>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 flex w-72 flex-col bg-card shadow-xl">
            <div className="flex h-16 items-center justify-between border-b px-4">
              <span className="font-bold">{schoolName}</span>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Tutup menu"
                onClick={() => setMobileMenuOpen(false)}
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
            <nav className="flex-1 space-y-4 overflow-y-auto p-3">
              {STAFF_NAV_GROUPS.map((group) => (
                <div key={group.label} className="space-y-1">
                  <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {group.label}
                  </p>
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-foreground"
                      >
                        <Icon className="h-4 w-4" />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              ))}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-2 border-b bg-card/85 px-4 backdrop-blur-md lg:px-6">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              aria-label="Buka menu"
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </Button>
            <PeriodSwitcher />
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="hidden sm:inline-flex text-muted-foreground"
            >
              <Search className="h-3.5 w-3.5" />
              <span>Cari siswa / menu...</span>
              <kbd className="ml-2 rounded border bg-muted px-1.5 text-[10px]">
                ⌘K
              </kbd>
            </Button>
            <Button variant="ghost" size="icon" aria-label="Notifikasi">
              <Bell className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Ganti tema"
              onClick={() =>
                setTheme(resolvedTheme === "dark" ? "light" : "dark")
              }
            >
              <Sun className="h-4 w-4 hidden dark:block" />
              <Moon className="h-4 w-4 block dark:hidden" />
            </Button>
          </div>
        </header>

        <main className="flex-1 p-4 pb-24 lg:p-6 lg:pb-8">{children}</main>

        {/* Mobile Bottom Navigation (5 item inti, target sentuh >= 44px) */}
        <nav className="fixed inset-x-0 bottom-0 z-30 flex h-16 items-center justify-around border-t bg-card/95 backdrop-blur-md lg:hidden">
          {MOBILE_BOTTOM_NAV.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/app" && pathname.startsWith(`${item.href}/`));
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex min-h-11 min-w-11 flex-col items-center justify-center gap-0.5 rounded-lg px-2 text-[11px] font-medium",
                  active ? "text-primary" : "text-muted-foreground"
                )}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
