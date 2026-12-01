"use client";

import { ArrowRight, BookOpen, School, Sparkles } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { InputOption } from "@/components/ui/input-option";
import type { EducationLevelValue } from "@/config/education-levels";
import { applySchoolPresetAction } from "@/features/onboarding/actions/setup.actions";
import { LevelSelectorGrid } from "@/features/onboarding/components/level-selector-grid";
import type { ReadinessStep } from "@/types/school.types";

const CURRICULUM_OPTIONS = [
  { value: "KURIKULUM_NASIONAL", label: "Kurikulum Nasional" },
  { value: "KURIKULUM_2013", label: "Kurikulum 2013" },
];

interface SetupWizardClientProps {
  schoolName: string;
  initialLevel: EducationLevelValue;
  initialCurriculum: "KURIKULUM_NASIONAL" | "KURIKULUM_2013";
  checklist: ReadinessStep[];
}

export function SetupWizardClient({
  schoolName,
  initialLevel,
  initialCurriculum,
  checklist,
}: SetupWizardClientProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [selectedLevel, setSelectedLevel] =
    useState<EducationLevelValue>(initialLevel);
  const [selectedCurriculum, setSelectedCurriculum] = useState<
    "KURIKULUM_NASIONAL" | "KURIKULUM_2013"
  >(initialCurriculum);

  function handleApplyPreset(): void {
    startTransition(async () => {
      const res = await applySchoolPresetAction({
        level: selectedLevel,
        curriculumType: selectedCurriculum,
      });
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      toast.success(
        `Preset jenjang ${selectedLevel} berhasil diterapkan ke Master Sekolah.`
      );
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <School className="size-4 text-primary" />
            Terapkan / Perbarui Preset Jenjang ({schoolName})
          </CardTitle>
          <CardDescription>
            Menambahkan Tingkat/Fase, Master Mapel, dan Kebijakan Nilai preset
            yang belum ada tanpa menghapus data yang sudah Anda ubah.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <LevelSelectorGrid
            value={selectedLevel}
            onChange={setSelectedLevel}
          />

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-4">
            <div className="w-full sm:w-64">
              <InputOption
                size="sm"
                leftIcon={<BookOpen className="size-3.5 text-primary" />}
                value={selectedCurriculum}
                onValueChange={(val) => {
                  setSelectedCurriculum(
                    val === "KURIKULUM_2013"
                      ? "KURIKULUM_2013"
                      : "KURIKULUM_NASIONAL"
                  );
                }}
                options={CURRICULUM_OPTIONS}
                placeholder="Pilih kurikulum"
              />
            </div>

            <Button
              type="button"
              disabled={isPending}
              onClick={handleApplyPreset}
            >
              <Sparkles className="size-4" />
              <span>
                {isPending ? "Menerapkan..." : "Terapkan Preset Jenjang"}
              </span>
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Panduan Langkah Lanjutan</CardTitle>
          <CardDescription>
            Klik tiap langkah untuk melengkapi data master sekolah.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          {checklist.map((step, index) => (
            <Link
              key={step.key}
              href={step.href}
              className="flex items-center justify-between gap-3 rounded-xl border border-border/70 p-3.5 transition-colors hover:bg-muted/50"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2">
                  <Badge variant={step.done ? "success" : "warning"}>
                    {step.done ? "Selesai" : `Langkah ${index + 1}`}
                  </Badge>
                  <span className="truncate text-sm font-semibold">
                    {step.label}
                  </span>
                </div>
                <p className="truncate text-xs text-muted-foreground">
                  {step.detail}
                </p>
              </div>
              <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
            </Link>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
