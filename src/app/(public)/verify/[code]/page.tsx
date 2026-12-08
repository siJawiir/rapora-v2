import { ArrowLeft, QrCode, ShieldAlert, ShieldCheck } from "lucide-react";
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
import { getPublicReportVerification } from "@/features/report-cards/repositories/report-print.repository";

export const dynamic = "force-dynamic";

export default async function VerifyReportPage({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<React.JSX.Element> {
  const { code } = await params;
  const result = await getPublicReportVerification(decodeURIComponent(code));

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
            <Badge variant={result.valid ? "success" : "danger"}>
              {result.verificationCode}
            </Badge>
          </div>
          <CardTitle className="pt-2 text-lg">
            Verifikasi Keaslian Dokumen Rapor / SKL
          </CardTitle>
          <CardDescription>
            Validasi dokumen resmi digital dengan perlindungan privasi data siswa.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {result.valid ? (
            <div className="space-y-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm">
              <div className="flex items-center gap-2 font-semibold text-emerald-700 dark:text-emerald-300">
                <ShieldCheck className="size-5 shrink-0" />
                <span>Dokumen Terverifikasi Resmi</span>
              </div>
              <dl className="grid grid-cols-2 gap-2 text-xs">
                <dt className="text-muted-foreground">Sekolah</dt>
                <dd className="font-medium text-foreground">{result.schoolName}</dd>
                <dt className="text-muted-foreground">Periode</dt>
                <dd className="font-medium text-foreground">
                  {result.periodName} ({result.academicYearName})
                </dd>
                <dt className="text-muted-foreground">Inisial Siswa</dt>
                <dd className="font-medium text-foreground">
                  {result.maskedStudentName} · Kelas {result.className}
                </dd>
                <dt className="text-muted-foreground">Versi Dokumen</dt>
                <dd className="font-medium text-foreground">
                  v{result.version ?? 1}
                  {result.publishedAt ? ` · Terbit ${result.publishedAt.slice(0, 10)}` : ""}
                </dd>
              </dl>
            </div>
          ) : (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-sm">
              <ShieldAlert className="mt-0.5 size-5 shrink-0 text-rose-600" />
              <div className="text-xs leading-relaxed text-muted-foreground">
                <strong className="block pb-1 text-sm font-semibold text-foreground">
                  Kode Verifikasi Tidak Ditemukan
                </strong>
                Kode rapor tidak valid atau dokumen belum diterbitkan resmi oleh kepala sekolah.
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
