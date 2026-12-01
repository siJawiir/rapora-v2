import {
  ArrowRight,
  BookOpen,
  Bot,
  CheckCircle2,
  GraduationCap,
  QrCode,
  ShieldCheck,
  Smartphone,
  Users,
} from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const HIGHLIGHTS = [
  {
    icon: BookOpen,
    title: "Universal PAUD/RA hingga SMA/MA/SMK",
    description:
      "Mendukung penuh Kurikulum Nasional (Permendikdasmen 13/2025), Kurikulum Madrasah Kemenag (KMA 450/2024 & P5RA), hingga Kurikulum 2013 (KI-1 s.d. KI-4).",
  },
  {
    icon: Bot,
    title: "AI Terintegrasi di Banyak Titik",
    description:
      "Ditenagai DeepSeek (AI SDK 6): draf deskripsi capaian TP/KD, narasi PAUD, catatan wali kelas, QA check rapor, hingga pemetaan impor Excel dengan perlindungan PII.",
  },
  {
    icon: Users,
    title: "Monitoring Guru, Orang Tua & Siswa",
    description:
      "Portal khusus orang tua dan siswa untuk memantau nilai, kehadiran harian, izin online, jurnal 7 kebiasaan, dan rapor resmi dengan tanda terima digital.",
  },
  {
    icon: GraduationCap,
    title: "Siklus Lengkap: SPMB hingga Kelulusan",
    description:
      "Mulai dari pendaftaran siswa baru (SPMB Permendikdasmen 3/2025), penempatan rombel, gradebook massal, kenaikan kelas, SKL, TKA, hingga arsip alumni.",
  },
  {
    icon: ShieldCheck,
    title: "Keamanan & Audit Berstandar Produksi",
    description:
      "Better Auth, otorisasi deny-by-default berbasis peran & penugasan, enkripsi NIK AES-256-GCM, snapshot rapor terbit, dan verifikasi keaslian QR.",
  },
  {
    icon: Smartphone,
    title: "Responsif Mobile-First & Siap Multi-Tenant",
    description:
      "Nyaman dipakai di HP untuk absensi harian, jurnal PAUD, dan portal orang tua, serta optimal di desktop untuk gradebook spreadsheet & manajemen sekolah.",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b bg-card/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold">
              R2
            </div>
            <span className="text-base font-bold tracking-tight">
              Raport Digital v2
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              render={<Link href="/verify/DEMO-2026" />}
            >
              <QrCode className="size-4" />
              <span className="hidden sm:inline">Verifikasi QR</span>
            </Button>
            <Button size="sm" render={<Link href="/login" />}>
              <span>Masuk</span>
              <ArrowRight className="size-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-20">
        <section className="mx-auto max-w-3xl text-center space-y-6">
          <Badge variant="default" className="px-3 py-1 text-xs">
            Fase 0 Fondasi Siap · Next.js 16 · Prisma 7 · Better Auth · DeepSeek AI
          </Badge>

          <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
            Sistem Rapor Digital{" "}
            <span className="text-primary">Universal &amp; Mudah Dipakai</span>
          </h1>

          <p className="text-base text-muted-foreground sm:text-lg">
            Dirancang ulang dari nol untuk guru, wali kelas, kepala sekolah,
            orang tua, dan siswa. Satu platform rapi untuk PAUD/TK/RA, SD/MI,
            SMP/MTs, SMA/MA, hingga SMK/MAK.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Button size="lg" render={<Link href="/login" />}>
              <span>Masuk ke Aplikasi</span>
              <ArrowRight className="size-4" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              render={<Link href="/verify/DEMO-2026" />}
            >
              Cek Verifikasi Rapor QR
            </Button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-4 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Kurikulum Nasional &amp; K-13
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Preset Sekolah Umum &amp; Madrasah
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Siap Multi-Tenant
            </span>
          </div>
        </section>

        <section className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.title} className="transition-shadow hover:shadow-md">
                <CardHeader className="pb-3">
                  <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <CardTitle className="text-base">{item.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </section>
      </main>
    </div>
  );
}
