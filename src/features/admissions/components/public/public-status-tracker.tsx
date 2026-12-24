"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Search } from "lucide-react";
import { useState, useTransition } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormDatePicker } from "@/components/forms/form-date-picker";
import { FormInput } from "@/components/forms/form-input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  lookupPublicApplicationStatusAction,
  resubmitPublicDocumentAction,
} from "@/features/admissions/actions/public-spmb.actions";
import { PublicStatusResultCard } from "@/features/admissions/components/public/public-status-result-card";
import {
  publicLookupFormSchema,
  type PublicLookupFormValues,
} from "@/features/admissions/schemas/admission-form.schemas";
import type { PublicStatusLookupResult } from "@/features/admissions/types/admission.types";

interface PublicStatusTrackerProps {
  schoolSlug: string;
  activePeriodId?: string;
}

export function PublicStatusTracker({
  schoolSlug,
  activePeriodId,
}: PublicStatusTrackerProps): React.JSX.Element {
  const [isPending, startTransition] = useTransition();
  const [reuploadingId, setReuploadingId] = useState<string | null>(null);
  const [result, setResult] = useState<PublicStatusLookupResult | null>(null);
  const [lastCreds, setLastCreds] = useState<PublicLookupFormValues | null>(null);

  const methods = useForm<PublicLookupFormValues>({
    resolver: zodResolver(publicLookupFormSchema),
    defaultValues: { registrationNumber: "", birthDate: "" },
  });

  function handleLookup(values: PublicLookupFormValues): void {
    startTransition(async () => {
      const res = await lookupPublicApplicationStatusAction({
        schoolSlug,
        registrationNumber: values.registrationNumber,
        birthDate: values.birthDate,
      });
      if (!res.ok) {
        toast.error(res.error);
        setResult(null);
        return;
      }
      setLastCreds(values);
      setResult(res.data);
    });
  }

  async function handleReupload(docId: string, file: File): Promise<void> {
    if (!lastCreds || !activePeriodId) {
      toast.error("Periode upload ulang belum tersedia.");
      return;
    }
    setReuploadingId(docId);
    try {
      const fd = new FormData();
      fd.append("periodId", activePeriodId);
      fd.append("file", file);
      const upRes = await fetch("/api/spmb/upload", { method: "POST", body: fd });
      const upJson = (await upRes.json()) as { id?: string; error?: string };
      if (!upRes.ok || !upJson.id) {
        toast.error(upJson.error ?? "Gagal mengunggah perbaikan berkas.");
        return;
      }
      const res = await resubmitPublicDocumentAction({
        schoolSlug,
        registrationNumber: lastCreds.registrationNumber,
        birthDate: lastCreds.birthDate,
        documentId: docId,
        newFileId: upJson.id,
      });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success("Berkas perbaikan dikirim ke panitia.");
      handleLookup(lastCreds);
    } catch {
      toast.error("Terjadi kesalahan saat mengunggah ulang.");
    } finally {
      setReuploadingId(null);
    }
  }

  return (
    <Card padding="none" className="space-y-4 p-4 sm:p-5">
      <div>
        <h2 className="flex items-center gap-2 text-sm font-bold text-foreground sm:text-base">
          <Search className="size-4 text-primary" />
          <span>Cek Status Pendaftaran</span>
        </h2>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Masukkan Nomor Registrasi dan Tanggal Lahir anak untuk memantau progres seleksi.
        </p>
      </div>

      <FormProvider {...methods}>
        <form onSubmit={(e) => void methods.handleSubmit(handleLookup)(e)} className="space-y-3">
          <FormInput<PublicLookupFormValues>
            name="registrationNumber"
            label="Nomor Registrasi"
            placeholder="SPMB-2027-XXXXXX"
            required
          />
          <FormDatePicker<PublicLookupFormValues> name="birthDate" label="Tanggal Lahir Anak" required />
          <Button type="submit" disabled={isPending} className="h-11 w-full gap-1.5 sm:h-10">
            <Search className="size-4" />
            <span>{isPending ? "Mencari..." : "Lihat Status Pendaftaran"}</span>
          </Button>
        </form>
      </FormProvider>

      {result ? (
        <PublicStatusResultCard
          result={result}
          reuploadingId={reuploadingId}
          onReupload={handleReupload}
        />
      ) : null}
    </Card>
  );
}
