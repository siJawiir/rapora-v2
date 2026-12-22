"use client";

import { ArrowLeft, Printer } from "lucide-react";
import Link from "next/link";
import type * as React from "react";
import { Button } from "@/components/ui/button";

interface PrintActionToolbarProps {
  backHref: string;
  backLabel?: string;
  printLabel?: string;
  extraActions?: React.ReactNode;
  beforePrint?: () => Promise<void> | void;
}

/** Shared non-printable capsule toolbar for report cards, SKL, STTB, and transfer letters. */
export function PrintActionToolbar({
  backHref,
  backLabel = "Kembali",
  printLabel = "Cetak / Simpan PDF",
  extraActions,
  beforePrint,
}: PrintActionToolbarProps): React.JSX.Element {
  const handlePrint = async (): Promise<void> => {
    if (beforePrint) {
      await beforePrint();
    }
    window.print();
  };

  return (
    <div className="sticky top-0 z-30 border-b border-border bg-card/95 px-4 py-3 backdrop-blur-md print:hidden">
      <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-2">
        <Button variant="outline" size="sm" render={<Link href={backHref} />}>
          <ArrowLeft className="size-3.5" />
          <span>{backLabel}</span>
        </Button>

        <div className="flex flex-wrap items-center gap-2">
          {extraActions}
          <Button
            type="button"
            size="sm"
            onClick={() => {
              void handlePrint();
            }}
          >
            <Printer className="size-3.5" />
            <span>{printLabel}</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
