"use client";

import { ArrowLeft, Printer, ShieldCheck, Sparkles } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface GraduationPrintControlsProps {
  backHref: string;
  verificationCode: string | null;
  statusLabel: string;
  isEarlyChildhood?: boolean;
  titleLabel: string;
}

export function GraduationPrintControls({
  backHref,
  verificationCode,
  statusLabel,
  isEarlyChildhood = false,
  titleLabel,
}: GraduationPrintControlsProps): React.JSX.Element {
  return (
    <div className="mx-auto mb-5 flex max-w-[210mm] flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-3 shadow-2xs print:hidden">
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="ghost" render={<Link href={backHref} />}>
          <ArrowLeft className="size-4" />
          <span>Kembali</span>
        </Button>
        <Badge variant="outline">{statusLabel}</Badge>
        <Badge
          variant={isEarlyChildhood ? "secondary" : "outline"}
          className={
            isEarlyChildhood
              ? "gap-1 bg-sky-50 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300"
              : ""
          }
        >
          {isEarlyChildhood ? <Sparkles className="size-3" /> : null}
          <span>{titleLabel}</span>
        </Badge>
      </div>

      <div className="flex items-center gap-2">
        {verificationCode ? (
          <Button
            size="sm"
            variant="outline"
            render={<Link href={`/verify/${verificationCode}`} />}
          >
            <ShieldCheck className="size-3.5 text-emerald-600" />
            <span>Cek Verifikasi</span>
          </Button>
        ) : null}
        <Button
          type="button"
          size="sm"
          onClick={() => {
            window.print();
          }}
        >
          <Printer className="size-4" />
          <span>Cetak / Simpan PDF</span>
        </Button>
      </div>
    </div>
  );
}
