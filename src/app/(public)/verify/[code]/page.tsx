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
}) {
  const { code } = await params;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-lg space-y-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/">
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Beranda
          </Link>
        </Button>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <QrCode className="h-5 w-5" />
              </div>
              <Badge variant="default">Kode: {code}</Badge>
            </div>
            <CardTitle className="pt-2 text-lg">
              Verifikasi Keaslian Dokumen Rapor / SKL
            </CardTitle>
            <CardDescription>
              Halaman publik ini memvalidasi kode QR yang tercetak pada rapor
              resmi dan Surat Keterangan Lulus (SKL).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex items-start gap-2.5 rounded-lg border bg-muted/50 p-3.5">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
              <div className="space-y-1">
                <p className="font-medium">Endpoint Verifikasi Siap</p>
                <p className="text-xs text-muted-foreground">
                  Setelah database terhubung dan rapor diterbitkan (status
                  PUBLISHED), halaman ini menampilkan nama sekolah, periode
                  semester, inisial siswa, tanggal terbit, dan nomor versi
                  dokumen tanpa mengekspos PII sensitif.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
