"use client";

import { ShieldCheck, Sparkles } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LoginCredentialsForm } from "./login-credentials-form";

export function LoginForm({
  needsBootstrap,
}: {
  needsBootstrap: boolean;
}): React.JSX.Element {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-5 bg-background px-4 py-10">
      <div className="w-full max-w-md space-y-2 text-center">
        <Link href="/" className="inline-flex items-center gap-2.5">
          <span className="flex size-10 items-center justify-center rounded-xl bg-primary-solid font-bold text-white shadow-xs">
            R2
          </span>
          <span className="text-xl font-bold tracking-tight">Rapora v2</span>
        </Link>
        <p className="text-sm text-muted-foreground">
          Masuk sebagai Admin, Guru, Orang Tua, atau Siswa
        </p>
      </div>

      {needsBootstrap && (
        <Card className="w-full max-w-md border-primary/40 bg-primary/5">
          <CardContent className="flex items-center justify-between gap-3 p-4">
            <div className="space-y-0.5">
              <p className="text-sm font-semibold">
                Belum ada sekolah terdaftar
              </p>
              <p className="text-xs text-muted-foreground">
                Buat sekolah &amp; akun Admin pertama dalam 1 menit.
              </p>
            </div>
            <Button size="sm" render={<Link href="/setup-awal" />}>
              <Sparkles className="size-3.5" />
              <span>Setup Awal</span>
            </Button>
          </CardContent>
        </Card>
      )}

      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-lg">Masuk ke Akun</CardTitle>
          <CardDescription>
            Gunakan email atau username (NIP/NISN) yang terdaftar dari undangan
            sekolah.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <LoginCredentialsForm />
        </CardContent>
        <CardFooter className="border-t border-border/70 pt-4">
          <div className="flex items-start gap-2 rounded-xl bg-muted/70 p-3 text-xs text-muted-foreground">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              Untuk keamanan data siswa, akun guru, orang tua, dan siswa dibuat
              melalui undangan resmi Admin Sekolah.
            </span>
          </div>
        </CardFooter>
      </Card>
    </main>
  );
}
