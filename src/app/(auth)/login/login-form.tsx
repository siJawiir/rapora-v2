"use client";

import Link from "next/link";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Button } from "@/components/ui/button";
import { LoginCredentialsForm } from "./login-credentials-form";

export function LoginForm({
  needsBootstrap,
}: {
  needsBootstrap: boolean;
}): React.JSX.Element {
  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <header className="border-b border-border/70">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex size-7 items-center justify-center rounded-md bg-primary-solid text-xs font-bold text-white">
              R
            </span>
            <span className="text-sm font-bold tracking-tight text-foreground">
              Rapora
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <ThemeToggle variant="icon" />
            <Button
              variant="ghost"
              size="sm"
              className="rounded-lg"
              render={<Link href="/" />}
            >
              Beranda
            </Button>
          </div>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-8">
        <div className="w-full max-w-[380px]">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
            Portal Akademik
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-[-0.025em] text-foreground">
            Masuk ke Rapora
          </h1>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Gunakan email sekolah atau NISN/NIP terdaftar.
          </p>

          {needsBootstrap && (
            <div className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-border bg-card px-3.5 py-2.5 text-xs">
              <span className="font-medium text-foreground">
                Belum ada sekolah terdaftar
              </span>
              <Button
                size="xs"
                className="rounded-md"
                render={<Link href="/setup-awal" />}
              >
                Setup Awal
              </Button>
            </div>
          )}

          <div className="mt-5 rounded-xl border border-border bg-card p-5 sm:p-6">
            <LoginCredentialsForm />
          </div>
        </div>
      </main>

      <footer className="border-t border-border/70">
        <div className="mx-auto flex max-w-5xl items-center justify-center px-4 py-4 text-center text-xs text-muted-foreground sm:px-6">
          <span>&copy; 2026 Rapora v2 by Zatzet</span>
        </div>
      </footer>
    </div>
  );
}
