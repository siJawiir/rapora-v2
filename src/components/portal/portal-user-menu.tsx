"use client";

import { ChevronDown, LogOut, Settings, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "@bprogress/next/app";
import { useState } from "react";
import { toast } from "sonner";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import {
  SETTINGS_HUB_PERMISSIONS,
  hasAnyPermission,
} from "@/config/navigation";
import { getInitials } from "@/lib/utils";
import { useSchoolContext } from "@/providers/school-provider";
import { signOut } from "@/server/auth/auth-client";

export function PortalUserMenu(): React.JSX.Element {
  const router = useRouter();
  const { userName, userEmail, userRole, permissions } = useSchoolContext();
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const canAccessSettings = hasAnyPermission(
    permissions,
    SETTINGS_HUB_PERMISSIONS
  );

  const roleLabels = userRole
    .split(" · ")
    .map((r) => r.trim())
    .filter(Boolean);

  async function handleSignOut(): Promise<void> {
    setSigningOut(true);
    try {
      await signOut();
      setOpen(false);
      toast.success("Berhasil keluar dari sesi.");
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Gagal keluar dari sesi.");
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <button
            type="button"
            className="flex h-9 cursor-pointer items-center gap-2 rounded-full border border-border bg-card pr-3 pl-1.5 text-left transition-colors hover:bg-muted/60 focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20 focus-visible:outline-none"
            aria-label="Menu akun pengguna"
          >
            <Avatar size="sm">
              <AvatarFallback className="bg-primary-solid text-[10px] font-bold text-white">
                {getInitials(userName) || "U"}
              </AvatarFallback>
            </Avatar>
            <span className="hidden max-w-28 truncate text-[13px] font-semibold text-foreground sm:inline">
              {userName}
            </span>
            <ChevronDown className="size-3.5 text-muted-foreground" />
          </button>
        }
      />

      <PopoverContent align="end" className="w-72 overflow-hidden p-4">
        <div className="flex items-center gap-3">
          <Avatar>
            <AvatarFallback className="bg-primary-solid text-xs font-bold text-white">
              {getInitials(userName) || "U"}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1 space-y-0.5">
            <p className="truncate text-sm font-semibold text-foreground">
              {userName}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {userEmail}
            </p>
          </div>
        </div>

        {roleLabels.length > 0 ? (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {roleLabels.map((role) => (
              <Badge key={role} variant="secondary" className="max-w-full gap-1">
                <ShieldCheck className="size-3 shrink-0" />
                <span className="truncate">{role}</span>
              </Badge>
            ))}
          </div>
        ) : null}

        <Separator className="my-3" />

        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-muted-foreground">
            Tema Tampilan
          </p>
          <ThemeToggle variant="segmented" />
        </div>

        <Separator className="my-3" />

        <div className="space-y-1">
          {canAccessSettings ? (
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start px-3"
              onClick={() => {
                setOpen(false);
              }}
              render={<Link href="/app/settings" />}
            >
              <Settings className="size-4 text-muted-foreground" />
              <span>Pengaturan Sekolah</span>
            </Button>
          ) : null}
          <Button
            variant="destructive"
            size="sm"
            disabled={signingOut}
            onClick={() => void handleSignOut()}
            className="w-full justify-start px-3"
          >
            <LogOut className="size-4" />
            <span>{signingOut ? "Keluar..." : "Keluar dari Akun"}</span>
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
