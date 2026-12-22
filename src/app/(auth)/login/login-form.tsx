"use client";

import Link from "next/link";
import { AuthPageShell } from "@/components/shared/auth-page-shell";
import { Button } from "@/components/ui/button";
import { LoginCredentialsForm } from "./login-credentials-form";

export function LoginForm({
  needsBootstrap,
}: {
  needsBootstrap: boolean;
}): React.JSX.Element {
  return (
    <AuthPageShell
      title="Masuk ke Rapora"
      subtitle="Gunakan email sekolah atau NISN/NIP terdaftar."
      headerHref="/"
      headerLabel="Beranda"
      topSlot={
        needsBootstrap ? (
          <div className="mt-4 flex items-center justify-between gap-3 rounded-full border border-border bg-card py-2 pr-2 pl-4 text-xs shadow-2xs">
            <span className="font-medium text-foreground">
              Belum ada sekolah terdaftar
            </span>
            <Button size="xs" render={<Link href="/setup-awal" />}>
              Setup Awal
            </Button>
          </div>
        ) : null
      }
    >
      <LoginCredentialsForm />
    </AuthPageShell>
  );
}
