"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { School } from "lucide-react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { z } from "zod";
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
import { SetupPresetFooter } from "@/features/onboarding/components/setup-preset-footer";
import { useAppAction } from "@/hooks/use-app-action";

const setupPresetSchema = z.object({
  level: z.string().min(1),
  curriculumType: z.enum(["KURIKULUM_NASIONAL", "KURIKULUM_2013"]),
});

type SetupPresetFormValues = z.infer<typeof setupPresetSchema>;

interface SetupPresetCardProps {
  schoolName: string;
  initialLevel: EducationLevelValue;
  initialCurriculum: "KURIKULUM_NASIONAL" | "KURIKULUM_2013";
}

export function SetupPresetCard({
  schoolName,
  initialLevel,
  initialCurriculum,
}: SetupPresetCardProps): React.JSX.Element {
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
    <FormProvider {...methods}>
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
            <SetupPresetFooter isPending={applyMutation.isPending} />
          </form>
        </CardContent>
      </Card>
    </FormProvider>
  );
}
