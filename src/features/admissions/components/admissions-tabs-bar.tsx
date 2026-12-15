"use client";

import {
  Award,
  CalendarRange,
  Check,
  ClipboardCheck,
  Copy,
  ExternalLink,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { InputOption, type OptionItem } from "@/components/ui/input-option";
import { Scrollable } from "@/components/ui/scrollable";
import { TabsList, TabsTrigger } from "@/components/ui/tabs";

interface AdmissionsTabsBarProps {
  schoolSlug: string;
  periodOptions: OptionItem[];
  selectedPeriodId: string;
  applicantsCount: number;
  periodsCount: number;
  onPeriodChange: (periodId: string) => void;
}

export function AdmissionsTabsBar({
  schoolSlug,
  periodOptions,
  selectedPeriodId,
  applicantsCount,
  periodsCount,
  onPeriodChange,
}: AdmissionsTabsBarProps): React.JSX.Element {
  const [copied, setCopied] = useState(false);

  function handleCopyPublicLink(): void {
    if (typeof window === "undefined") return;
    const url = `${window.location.origin}/spmb/${schoolSlug}`;
    void navigator.clipboard.writeText(url);
    setCopied(true);
    toast.success("Link portal publik SPMB disalin.");
    setTimeout(() => {
      setCopied(false);
    }, 2000);
  }

  return (
    <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
      <Scrollable orientation="horizontal" className="w-full lg:w-auto">
        <TabsList className="w-max min-w-full lg:w-auto">
          <TabsTrigger value="applicants" className="gap-1.5 text-xs sm:text-sm">
            <ClipboardCheck className="size-3.5 sm:size-4" />
            <span>Antrean Pendaftar ({applicantsCount})</span>
          </TabsTrigger>
          <TabsTrigger value="periods" className="gap-1.5 text-xs sm:text-sm">
            <CalendarRange className="size-3.5 sm:size-4" />
            <span>Periode &amp; Jalur ({periodsCount})</span>
          </TabsTrigger>
          <TabsTrigger value="selection" className="gap-1.5 text-xs sm:text-sm">
            <Award className="size-3.5 sm:size-4" />
            <span>Seleksi &amp; Konversi</span>
          </TabsTrigger>
        </TabsList>
      </Scrollable>

      <div className="flex flex-wrap items-center gap-2">
        {periodOptions.length > 0 && (
          <div className="min-w-48 flex-1 sm:w-56 sm:flex-none">
            <InputOption
              size="sm"
              searchable={false}
              value={selectedPeriodId}
              options={periodOptions}
              placeholder="Pilih periode SPMB..."
              onValueChange={(val) => {
                if (val) onPeriodChange(val);
              }}
            />
          </div>
        )}
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={handleCopyPublicLink}
          className="h-8 gap-1.5 text-xs"
        >
          {copied ? <Check className="size-3.5 text-emerald-600" /> : <Copy className="size-3.5" />}
          <span>Salin Link Publik</span>
        </Button>
        <Button
          size="sm"
          variant="outline"
          className="h-8 gap-1.5 text-xs"
          render={<Link href={`/spmb/${schoolSlug}`} target="_blank" />}
        >
          <ExternalLink className="size-3.5" />
          <span className="hidden sm:inline">Portal SPMB</span>
        </Button>
      </div>
    </div>
  );
}
