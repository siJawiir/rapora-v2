"use client";

import { ClipboardList, Target, Users } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TeachingAssessmentsPreviewTab } from "@/features/teaching/components/teaching-assessments-preview-tab";
import { TeachingObjectivesTab } from "@/features/teaching/components/teaching-objectives-tab";
import { TeachingStudentsTab } from "@/features/teaching/components/teaching-students-tab";
import type { TeachingAssignmentDetailData } from "@/features/teaching/types/teaching.types";

interface TeachingDetailTabsProps {
  detail: TeachingAssignmentDetailData;
  termName: string;
  canManageObjectives: boolean;
}

export function TeachingDetailTabs({
  detail,
  termName,
  canManageObjectives,
}: TeachingDetailTabsProps): React.JSX.Element {
  return (
    <Tabs defaultValue="students" className="space-y-4">
      <TabsList>
        <TabsTrigger value="students" className="gap-1.5">
          <Users className="size-4" />
          <span>Daftar Siswa ({detail.students.length})</span>
        </TabsTrigger>
        <TabsTrigger value="objectives" className="gap-1.5">
          <Target className="size-4" />
          <span>Bank TP / KD ({detail.objectives.length})</span>
        </TabsTrigger>
        <TabsTrigger value="assessments" className="gap-1.5">
          <ClipboardList className="size-4" />
          <span>Asesmen &amp; Nilai ({detail.assessments.length})</span>
        </TabsTrigger>
      </TabsList>

      <TabsContent value="students">
        <TeachingStudentsTab students={detail.students} />
      </TabsContent>

      <TabsContent value="objectives">
        <TeachingObjectivesTab
          teachingAssignmentId={detail.id}
          objectives={detail.objectives}
          canManageObjectives={canManageObjectives}
          isK13={detail.curriculumType === "KURIKULUM_2013"}
        />
      </TabsContent>

      <TabsContent value="assessments">
        <TeachingAssessmentsPreviewTab
          assignmentId={detail.id}
          assessments={detail.assessments}
          totalStudents={detail.students.length}
          termName={termName}
        />
      </TabsContent>
    </Tabs>
  );
}
