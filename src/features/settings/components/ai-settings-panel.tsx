"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Activity, Cpu, Gauge, Save, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormGroup } from "@/components/forms/form-group";
import { FormInputNumber } from "@/components/forms/form-input-number";
import { FormInputOption } from "@/components/forms/form-input-option";
import { FormSwitch } from "@/components/forms/form-switch";
import { StatsCard } from "@/components/shared/stats-card";
import { Button } from "@/components/ui/button";
import type { OptionItem } from "@/components/ui/input-option";
import { updateAiSettingsAction } from "@/features/settings/actions/ai-settings.actions";
import { AiLogsCard } from "@/features/settings/components/ai-logs-card";
import type { AiSettingsWorkspaceData } from "@/features/settings/repositories/ai-settings.repository";
import {
  aiSettingsFormSchema,
  type AiSettingsFormValues,
} from "@/features/settings/schemas/ai-settings.schemas";

interface AiSettingsPanelProps {
  data: AiSettingsWorkspaceData;
}

const TONE_OPTIONS: OptionItem[] = [
  { value: "HANGAT_PAUD", label: "Hangat & Ramah PAUD", description: "Deskriptif positif untuk orang tua TK/PAUD" },
  { value: "ISLAMI", label: "Islami Santun", description: "Menyertakan ungkapan syukur yang wajar" },
  { value: "KRISTIANI", label: "Kristiani Penuh Kasih", description: "Bahasa sopan penuh pengharapan" },
  { value: "NETRAL", label: "Formal Akademik Netral", description: "Bahasa Indonesia baku untuk SD–SMA" },
];

export function AiSettingsPanel({
  data,
}: AiSettingsPanelProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const methods = useForm<AiSettingsFormValues>({
    resolver: zodResolver(aiSettingsFormSchema),
    defaultValues: data.config,
  });

  function handleSave(values: AiSettingsFormValues): void {
    startTransition(async () => {
      const res = await updateAiSettingsAction(values);
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      toast.success("Pengaturan AI sekolah berhasil disimpan.");
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
        <StatsCard
          label="Panggilan Bulan Ini"
          value={`${data.telemetry.monthCalls}/${data.config.aiMonthlyQuota}`}
          hint="Batas kuota bulanan"
          icon={Sparkles}
          className="p-3.5 sm:p-4"
        />
        <StatsCard
          label="Total Token"
          value={data.telemetry.totalTokens.toLocaleString("id-ID")}
          hint="Input + output DeepSeek"
          icon={Cpu}
          className="p-3.5 sm:p-4"
        />
        <StatsCard
          label="Rata-rata Latensi"
          value={`${data.telemetry.avgLatencyMs} ms`}
          hint="Waktu respons model"
          icon={Gauge}
          className="p-3.5 sm:p-4"
        />
        <StatsCard
          label="Status Koneksi"
          value={data.telemetry.hasApiKey ? "Terhubung" : "Fallback"}
          hint={data.telemetry.hasApiKey ? "DeepSeek API aktif" : "Mode deterministik lokal"}
          icon={Activity}
          className="p-3.5 sm:p-4"
        />
      </div>

      <FormProvider {...methods}>
        <form
          onSubmit={(e) => void methods.handleSubmit(handleSave)(e)}
          className="space-y-4 rounded-[28px] border border-border bg-card p-5 sm:p-6 shadow-2xs"
        >
          <FormGroup
            label="Konfigurasi Asisten & Generator AI"
            description="Sesuaikan nada bahasa AI untuk draf narasi rapor, analitik, dan batas pemakaian bulanan."
            columns={2}
          >
            <FormInputOption<AiSettingsFormValues>
              name="aiTone"
              label="Nada Bahasa Default AI"
              options={TONE_OPTIONS}
              searchable={false}
              required
            />
            <FormInputNumber<AiSettingsFormValues>
              name="aiMonthlyQuota"
              label="Batas Kuota Bulanan"
              min={10}
              max={50000}
              thousandSeparator={false}
              rightAddon="kali"
              fallbackValue={500}
              required
            />
            <FormSwitch<AiSettingsFormValues>
              name="aiEnabled"
              label="Aktifkan Fitur AI Sekolah"
              description="Jika dimatikan, seluruh fitur otomatis berjalan dengan aturan deterministik lokal."
              containerClassName="sm:col-span-2"
            />
          </FormGroup>

          <div className="flex justify-end">
            <Button type="submit" disabled={isPending} className="gap-1.5">
              <Save className="size-4" />
              <span>{isPending ? "Menyimpan..." : "Simpan Pengaturan AI"}</span>
            </Button>
          </div>
        </form>
      </FormProvider>

      <AiLogsCard logs={data.logs} />
    </div>
  );
}
