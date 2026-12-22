"use client";

import { ShieldCheck, Sparkles } from "lucide-react";
import Link from "next/link";
import { PrintActionToolbar } from "@/components/shared/print-action-toolbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface GraduationPrintControlsProps {
  backHref: string;
  verificationCode: string | null;
  statusLabel: string;
  isEarlyChildhood?: boolean;
  titleLabel: string;
}

async function waitForImages(): Promise<void> {
  const images = Array.from(document.querySelectorAll("img"));
  await Promise.all(images.map((img) => img.decode().catch(() => undefined)));
}

export function GraduationPrintControls({
  backHref,
  verificationCode,
  statusLabel,
  isEarlyChildhood = false,
  titleLabel,
}: GraduationPrintControlsProps): React.JSX.Element {
  return (
    <PrintActionToolbar
      backHref={backHref}
      backLabel="Kembali"
      beforePrint={waitForImages}
      extraActions={
        <>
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
        </>
      }
    />
  );
}
