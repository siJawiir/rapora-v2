"use client";

import { QRCodeSVG } from "qrcode.react";
import { cn } from "@/lib/utils";

interface VerificationQrCodeProps {
  value: string;
  size?: number;
  label?: string;
  className?: string;
}

/** Crisp vector QR code rendered cleanly for both screens and A4 PDF printing. */
export function VerificationQrCode({
  value,
  size = 64,
  label,
  className,
}: VerificationQrCodeProps): React.JSX.Element {
  return (
    <div className={cn("inline-flex flex-col items-center gap-1", className)}>
      <div className="rounded-xl border border-slate-200 bg-white p-1.5 shadow-2xs print:border-slate-300 print:shadow-none">
        <QRCodeSVG value={value} size={size} level="M" includeMargin={false} />
      </div>
      {label ? (
        <span className="max-w-28 truncate text-[9px] font-medium text-slate-600">
          {label}
        </span>
      ) : null}
    </div>
  );
}
