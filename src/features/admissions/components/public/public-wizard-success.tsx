"use client";

import { CheckCircle2, Copy, Search } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { SubmittedRegistrationReceipt } from "@/features/admissions/hooks/use-public-spmb-wizard";

interface PublicWizardSuccessProps {
  schoolSlug: string;
  receipt: SubmittedRegistrationReceipt;
}

export function PublicWizardSuccess({
  schoolSlug,
  receipt,
}: PublicWizardSuccessProps): React.JSX.Element {
  return (
    <div className="mx-auto max-w-lg space-y-5 rounded-2xl border border-emerald-500/30 bg-card p-6 text-center shadow-sm">
      <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600">
        <CheckCircle2 className="size-8" />
      </div>

      <div className="space-y-1">
        <h2 className="text-lg font-bold text-foreground">Pendaftaran Berhasil Dikirim!</h2>
        <p className="text-xs text-muted-foreground">
          Simpan Nomor Registrasi berikut untuk mengecek status verifikasi berkas dan hasil
          seleksi {receipt.fullName}.
        </p>
      </div>

      <div className="space-y-2 rounded-xl border border-border bg-muted/40 p-4">
        <p className="text-[11px] font-medium text-muted-foreground">Nomor Registrasi Anda</p>
        <p className="font-mono text-2xl font-extrabold tracking-wider text-primary">
          {receipt.registrationNumber}
        </p>
        <p className="text-xs text-muted-foreground">{receipt.trackName}</p>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => {
            void navigator.clipboard.writeText(receipt.registrationNumber);
            toast.success("Nomor registrasi disalin.");
          }}
          className="mt-1 gap-1.5 text-xs"
        >
          <Copy className="size-3.5" />
          <span>Salin Nomor Registrasi</span>
        </Button>
      </div>

      <Button className="w-full gap-1.5" render={<Link href={`/spmb/${schoolSlug}`} />}>
        <Search className="size-4" />
        <span>Kembali &amp; Cek Status Pendaftaran</span>
      </Button>
    </div>
  );
}
