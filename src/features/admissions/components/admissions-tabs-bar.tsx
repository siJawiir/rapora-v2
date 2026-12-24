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
      <div className="min-w-0">
        <TabsList className="w-max lg:w-auto">
          <TabsTrigger value="applicants">
            <ClipboardCheck />
            <span>Antrean Pendaftar ({applicantsCount})</span>
          </TabsTrigger>
          <TabsTrigger value="periods">
            <CalendarRange />
            <span>Periode &amp; Jalur ({periodsCount})</span>
          </TabsTrigger>
          <TabsTrigger value="selection">
            <Award />
            <span>Seleksi &amp; Konversi</span>
          </TabsTrigger>
        </TabsList>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2">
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
        >
          {copied ? <Check className="text-emerald-600" /> : <Copy />}
          <span>Salin Link Publik</span>
        </Button>
        <Button
          size="sm"
          variant="outline"
          render={<Link href={`/spmb/${schoolSlug}`} target="_blank" />}
        >
          <ExternalLink />
          <span className="hidden sm:inline">Portal SPMB</span>
        </Button>
      </div>
    </div>
  );
}
