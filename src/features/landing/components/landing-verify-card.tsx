"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { QrCode } from "lucide-react";
import { useRouter } from "@bprogress/next/app";
import { FormProvider, useForm } from "react-hook-form";
import { z } from "zod";
import { FormInput } from "@/components/forms/form-input";
import { Button } from "@/components/ui/button";

const verifySchema = z.object({
  code: z.string().trim(),
});

type VerifyInput = z.infer<typeof verifySchema>;

export function LandingVerifyCard(): React.JSX.Element {
  const router = useRouter();
  const methods = useForm<VerifyInput>({
    resolver: zodResolver(verifySchema),
    defaultValues: { code: "" },
  });

  function onSubmit(values: VerifyInput): void {
    const targetCode = values.code.trim() || "DEMO-2026";
    router.push(`/verify/${encodeURIComponent(targetCode)}`);
  }

  return (
    <div className="rounded-[28px] border border-border bg-card p-6 shadow-2xs sm:p-7">
      <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
        <span className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-primary">
          <QrCode className="size-4" />
        </span>
        <span>Verifikasi Dokumen</span>
      </div>

      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
        Cek keaslian rapor atau SKL resmi menggunakan kode dokumen.
      </p>

      <FormProvider {...methods}>
        <form
          onSubmit={(e) => void methods.handleSubmit(onSubmit)(e)}
          className="mt-5 space-y-3"
        >
          <FormInput<VerifyInput>
            name="code"
            placeholder="Masukkan kode dokumen"
            aria-label="Kode dokumen rapor"
          />
          <Button type="submit" variant="secondary" className="w-full">
            Periksa Keaslian
          </Button>
        </form>
      </FormProvider>

      <p className="mt-5 border-t border-border pt-4 text-xs text-muted-foreground">
        PAUD – SMK/MA · Kurikulum Nasional &amp; K-13
      </p>
    </div>
  );
}
