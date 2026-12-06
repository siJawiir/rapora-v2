"use client";

import { QrCode } from "lucide-react";
import { useRouter } from "@bprogress/next/app";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function LandingVerifyCard(): React.JSX.Element {
  const router = useRouter();
  const [code, setCode] = useState("");

  function handleSubmit(event: React.SyntheticEvent<HTMLFormElement>): void {
    event.preventDefault();
    const targetCode = code.trim() || "DEMO-2026";
    router.push(`/verify/${encodeURIComponent(targetCode)}`);
  }

  return (
    <div className="rounded-xl border border-border bg-card p-6 sm:p-7">
      <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
        <QrCode className="size-4 text-muted-foreground" />
        <span>Verifikasi Dokumen</span>
      </div>

      <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
        Cek keaslian rapor atau SKL resmi menggunakan kode dokumen.
      </p>

      <form onSubmit={handleSubmit} className="mt-5 space-y-2.5">
        <Input
          value={code}
          onChange={(event) => {
            setCode(event.target.value);
          }}
          placeholder="Masukkan kode dokumen"
          aria-label="Kode dokumen rapor"
          className="h-10 rounded-lg bg-background text-sm"
        />
        <Button type="submit" variant="secondary" className="w-full rounded-lg">
          Periksa Keaslian
        </Button>
      </form>

      <p className="mt-5 border-t border-border pt-4 text-xs text-muted-foreground">
        PAUD – SMK/MA · Kurikulum Nasional &amp; K-13
      </p>
    </div>
  );
}
