import { VerificationQrCode } from "@/components/shared/verification-qr-code";

interface PaudLiquidFooterProps {
  version: number;
  verificationCode: string | null;
}

export function PaudLiquidFooter({
  version,
  verificationCode,
}: PaudLiquidFooterProps): React.JSX.Element {
  return (
    <div className="relative mt-4 overflow-hidden pt-6 print:mt-auto print:pt-0">
      <svg
        aria-hidden="true"
        viewBox="0 0 800 90"
        preserveAspectRatio="none"
        className="pointer-events-none block h-14 w-full"
      >
        <path
          d="M0,38 C160,8 290,72 470,32 C610,2 715,54 800,26 L800,90 L0,90 Z"
          fill="#fbbf24"
          fillOpacity="0.35"
        />
        <path
          d="M0,48 C185,78 330,18 510,50 C645,74 735,34 800,48 L800,90 L0,90 Z"
          fill="#38bdf8"
          fillOpacity="0.45"
        />
        <path
          d="M0,62 C210,36 390,84 615,52 C700,40 755,62 800,56 L800,90 L0,90 Z"
          fill="#34d399"
          fillOpacity="0.55"
        />
      </svg>

      {verificationCode ? (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-emerald-50 px-7 py-2.5 font-mono text-[10px] text-emerald-900">
          <div className="space-y-0.5">
            <p className="font-semibold">Dokumen Rapor PAUD/TK Resmi · Versi {version}</p>
            <p>Verifikasi Digital: /verify/{verificationCode}</p>
          </div>
          <VerificationQrCode value={`/verify/${verificationCode}`} size={52} />
        </div>
      ) : null}
    </div>
  );
}
