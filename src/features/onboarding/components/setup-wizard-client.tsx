"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { EducationLevelValue } from "@/config/education-levels";
import { SetupPresetCard } from "@/features/onboarding/components/setup-preset-card";
import type { ReadinessStep } from "@/types/school.types";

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
  return (
    <div className="space-y-6">
      <SetupPresetCard
        schoolName={schoolName}
        initialLevel={initialLevel}
        initialCurriculum={initialCurriculum}
      />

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
