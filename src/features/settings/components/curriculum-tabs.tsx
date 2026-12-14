"use client";

import { BookOpen, Layers, SlidersHorizontal, Sparkles, Target } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { EducationLevelValue } from "@/config/education-levels";
import { applyCurriculumPresetAction } from "@/features/settings/actions/curriculum.actions";
import type { GradeSubjectRowItem } from "@/features/settings/components/grade-subject-dialog";
import { GradeSubjectsTab } from "@/features/settings/components/grade-subjects-tab";
import {
  ObjectivesTab,
  type ObjectiveRowItem,
} from "@/features/settings/components/objectives-tab";
import {
  PoliciesTab,
  type PolicyRowItem,
} from "@/features/settings/components/policies-tab";
import type { SubjectRowItem } from "@/features/settings/components/subject-dialog";
import { SubjectsTab } from "@/features/settings/components/subjects-tab";

interface CurriculumTabsProps {
  schoolLevel: EducationLevelValue;
  academicYearId: string | null;
  academicYearName: string | null;
  curriculumType: "KURIKULUM_NASIONAL" | "KURIKULUM_2013";
  subjects: SubjectRowItem[];
  gradeLevels: { id: string; name: string; phase: string; classNames: string[] }[];
  gradingPolicies: PolicyRowItem[];
  gradeSubjects: GradeSubjectRowItem[];
  objectives: ObjectiveRowItem[];
}

export function CurriculumTabs({
  schoolLevel,
  academicYearId,
  academicYearName,
  curriculumType,
  subjects,
  gradeLevels,
  gradingPolicies,
  gradeSubjects,
  objectives,
}: CurriculumTabsProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const activeSubjects = subjects.filter((s) => s.status === "ACTIVE");

  function handleApplyPreset(): void {
    startTransition(async () => {
      const res = await applyCurriculumPresetAction({
        level: schoolLevel,
        curriculumType,
      });
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      toast.success("Preset master jenjang diterapkan tanpa menimpa editan Anda.");
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <Card className="border-primary/30 bg-primary/5">
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 py-4">
          <div>
            <CardTitle className="text-base">
              Master Kurikulum Jenjang {schoolLevel}
            </CardTitle>
            <CardDescription>
              Atur mapel dan Bank TP/KD standar pada tingkat kelas agar seluruh
              rombel paralel mengikuti struktur yang seragam.
            </CardDescription>
          </div>
          <Button
            size="sm"
            variant="outline"
            disabled={isPending}
            onClick={handleApplyPreset}
          >
            <Sparkles className="size-4 text-primary" />
            <span>Terapkan Preset yang Belum Ada</span>
          </Button>
        </CardHeader>
      </Card>

      <Tabs defaultValue="grade-subjects" className="space-y-4">
        <TabsList>
          <TabsTrigger value="grade-subjects" className="gap-1.5">
            <Layers className="size-4" />
            <span>Struktur Tingkat ({gradeSubjects.length})</span>
          </TabsTrigger>
          <TabsTrigger value="objectives" className="gap-1.5">
            <Target className="size-4" />
            <span>Bank TP / KD ({objectives.length})</span>
          </TabsTrigger>
          <TabsTrigger value="subjects" className="gap-1.5">
            <BookOpen className="size-4" />
            <span>Master Mapel ({subjects.length})</span>
          </TabsTrigger>
          <TabsTrigger value="policies" className="gap-1.5">
            <SlidersHorizontal className="size-4" />
            <span>Kebijakan Nilai ({gradingPolicies.length})</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="grade-subjects">
          <GradeSubjectsTab
            academicYearId={academicYearId}
            academicYearName={academicYearName}
            defaultCurriculumType={curriculumType}
            gradeLevels={gradeLevels}
            subjects={activeSubjects}
            policies={gradingPolicies}
            gradeSubjects={gradeSubjects}
          />
        </TabsContent>

        <TabsContent value="objectives">
          <ObjectivesTab
            objectives={objectives}
            subjects={activeSubjects}
            gradeLevels={gradeLevels}
            gradeSubjects={gradeSubjects}
          />
        </TabsContent>

        <TabsContent value="subjects">
          <SubjectsTab subjects={subjects} />
        </TabsContent>

        <TabsContent value="policies">
          <PoliciesTab policies={gradingPolicies} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
