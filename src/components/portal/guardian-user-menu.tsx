"use client";

import { ChevronDown, LogOut } from "lucide-react";
import { useRouter } from "@bprogress/next/app";
import { useState } from "react";
import { toast } from "sonner";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { getInitials } from "@/lib/utils";
import { signOut } from "@/server/auth/auth-client";

interface GuardianUserMenuProps {
  userName: string;
  userEmail: string;
  portalMode: "guardian" | "student";
}

export function GuardianUserMenu({
  userName,
  userEmail,
  portalMode,
}: GuardianUserMenuProps): React.JSX.Element {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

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
            className="flex h-9 cursor-pointer items-center gap-2 rounded-full border border-border bg-card pr-2.5 pl-1.5 text-left transition-colors hover:bg-muted/60 focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20 focus-visible:outline-none"
            aria-label="Menu akun portal"
          >
            <Avatar size="sm">
              <AvatarFallback className="bg-primary-solid text-[10px] font-bold text-white">
                {getInitials(userName) || "P"}
              </AvatarFallback>
            </Avatar>
            <ChevronDown className="size-3.5 text-muted-foreground" />
          </button>
        }
      />

      <PopoverContent align="end" className="w-64 overflow-hidden p-4">
        <div className="space-y-0.5">
          <p className="truncate text-sm font-semibold text-foreground">
            {userName}
          </p>
          <p className="truncate text-xs text-muted-foreground">{userEmail}</p>
          <p className="pt-0.5 text-[11px] font-medium text-primary">
            {portalMode === "student" ? "Akun Siswa" : "Akun Orang Tua / Wali"}
          </p>
        </div>

        <Separator className="my-3" />

        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-muted-foreground">
            Tema Tampilan
          </p>
          <ThemeToggle variant="segmented" />
        </div>

        <Separator className="my-3" />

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
      </PopoverContent>
    </Popover>
  );
}
