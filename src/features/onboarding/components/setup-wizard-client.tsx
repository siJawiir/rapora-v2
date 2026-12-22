"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, BookOpen, School, Sparkles } from "lucide-react";
import Link from "next/link";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { FormInputOption } from "@/components/forms/form-input-option";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { EducationLevelValue } from "@/config/education-levels";
import { applySchoolPresetAction } from "@/features/onboarding/actions/setup.actions";
import { LevelSelectorGrid } from "@/features/onboarding/components/level-selector-grid";
import { useAppAction } from "@/hooks/use-app-action";
import type { ReadinessStep } from "@/types/school.types";

const CURRICULUM_OPTIONS = [
  { value: "KURIKULUM_NASIONAL", label: "Kurikulum Nasional" },
  { value: "KURIKULUM_2013", label: "Kurikulum 2013" },
];

const setupPresetSchema = z.object({
  level: z.string().min(1),
  curriculumType: z.enum(["KURIKULUM_NASIONAL", "KURIKULUM_2013"]),
});

type SetupPresetFormValues = z.infer<typeof setupPresetSchema>;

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
  const methods = useForm<SetupPresetFormValues>({
    resolver: zodResolver(setupPresetSchema),
    defaultValues: {
      level: initialLevel,
      curriculumType: initialCurriculum,
    },
  });

  const selectedLevel = useWatch({
    control: methods.control,
    name: "level",
  }) as EducationLevelValue;

  const applyMutation = useAppAction({
    action: applySchoolPresetAction,
    refreshRouter: true,
    successMessage: (_data, vars) =>
      `Preset jenjang ${vars.level} berhasil diterapkan ke Master Sekolah.`,
  });

  function onSubmit(values: SetupPresetFormValues): void {
    applyMutation.mutate({
      level: values.level as EducationLevelValue,
      curriculumType: values.curriculumType,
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
        <CardContent>
          <FormProvider {...methods}>
            <form
              onSubmit={(e) => void methods.handleSubmit(onSubmit)(e)}
              className="space-y-5"
            >
              <LevelSelectorGrid
                value={selectedLevel}
                onChange={(lvl) => {
                  methods.setValue("level", lvl, { shouldDirty: true });
                }}
              />

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-4">
                <div className="w-full sm:w-64">
                  <FormInputOption<SetupPresetFormValues>
                    name="curriculumType"
                    leftIcon={<BookOpen className="size-4 text-primary" />}
                    options={CURRICULUM_OPTIONS}
                    placeholder="Pilih kurikulum"
                    searchable={false}
                    clearable={false}
                  />
                </div>

                <Button type="submit" disabled={applyMutation.isPending}>
                  <Sparkles className="size-4" />
                  <span>
                    {applyMutation.isPending
                      ? "Menerapkan..."
                      : "Terapkan Preset Jenjang"}
                  </span>
                </Button>
              </div>
            </form>
          </FormProvider>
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
              className="flex items-center justify-between gap-3 rounded-3xl border border-border/80 px-4 py-3.5 transition-colors hover:border-primary/40 hover:bg-muted/40"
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
