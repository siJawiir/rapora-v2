"use client";

import { ArrowRight, Lock, Mail, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signIn } from "@/server/auth/auth-client";

export default function LoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!identifier.trim() || !password) {
      toast.error("Email/Username dan kata sandi wajib diisi.");
      return;
    }

    setLoading(true);
    try {
      const isEmail = identifier.includes("@");
      const result = isEmail
        ? await signIn.email({ email: identifier.trim(), password })
        : await signIn.username({ username: identifier.trim(), password });

      if (result.error) {
        toast.error(result.error.message || "Email/username atau kata sandi salah.");
        return;
      }

      toast.success("Berhasil masuk.");
      router.push("/app");
      router.refresh();
    } catch {
      toast.error("Gagal menghubungi server autentikasi.");
    } finally {
      setLoading(false);
    }
  }

  function handleDemoPreview(target: "/app" | "/portal") {
    document.cookie = "raport_demo_preview=1; path=/; max-age=3600; SameSite=Lax";
    router.push(target);
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground font-bold">
              R2
            </div>
            <span className="text-xl font-bold tracking-tight">
              Raport Digital v2
            </span>
          </Link>
          <p className="text-sm text-muted-foreground">
            Masuk sebagai Admin, Guru, Orang Tua, atau Siswa
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Masuk ke Akun</CardTitle>
            <CardDescription>
              Gunakan email atau username (NIP/NISN) yang terdaftar dari undangan
              sekolah.
            </CardDescription>
          </CardHeader>

          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="identifier">Email atau Username / NISN</Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="identifier"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="nama@sekolah.sch.id atau NISN"
                    className="pl-9"
                    autoComplete="username"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Kata Sandi</Label>
                  <Link
                    href="/forgot-password"
                    className="text-xs font-medium text-primary hover:underline"
                  >
                    Lupa kata sandi?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimal 8 karakter"
                    className="pl-9"
                    autoComplete="current-password"
                    required
                  />
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Memverifikasi..." : "Masuk"}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </CardContent>
          </form>

          <CardFooter className="flex-col gap-3 border-t pt-4">
            <div className="flex items-start gap-2 rounded-lg bg-muted/70 p-3 text-xs text-muted-foreground">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <span>
                Untuk keamanan data siswa, akun guru, orang tua, dan siswa dibuat
                melalui undangan resmi Admin Sekolah (tidak ada pendaftaran
                role terbuka).
              </span>
            </div>

            {process.env.NODE_ENV !== "production" && (
              <div className="flex w-full gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => handleDemoPreview("/app")}
                >
                  Pratinjau Area Staf
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => handleDemoPreview("/portal")}
                >
                  Pratinjau Portal Ortu
                </Button>
              </div>
            )}
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
