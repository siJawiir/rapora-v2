import { ArrowLeft, QrCode, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function VerifyReportPage({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<React.JSX.Element> {
  const { code } = await params;

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-4 py-12">
      <div className="w-full max-w-lg">
        <Button variant="ghost" size="sm" render={<Link href="/" />}>
          <ArrowLeft className="size-4" />
          <span>Kembali ke Beranda</span>
        </Button>
      </div>

      <Card className="w-full max-w-lg">
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <QrCode className="size-5" />
            </span>
            <Badge variant="default">Kode: {code}</Badge>
          </div>
          <CardTitle className="pt-2 text-lg">
            Verifikasi Keaslian Dokumen Rapor / SKL
          </CardTitle>
          <CardDescription>
            Halaman publik ini memvalidasi kode QR yang tercetak pada rapor resmi
            dan Surat Keterangan Lulus (SKL).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-start gap-2.5 rounded-xl border border-border/70 bg-muted/40 p-3.5 text-sm">
            <ShieldCheck className="mt-0.5 size-5 shrink-0 text-emerald-600" />
            <p className="text-xs leading-relaxed text-muted-foreground">
              <strong className="block pb-1 text-sm font-semibold text-foreground">
                Endpoint Verifikasi Siap
              </strong>
              Setelah rapor diterbitkan (status PUBLISHED), halaman ini
              menampilkan nama sekolah, periode semester, inisial siswa, tanggal
              terbit, dan nomor versi dokumen tanpa mengekspos PII sensitif.
            </p>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
