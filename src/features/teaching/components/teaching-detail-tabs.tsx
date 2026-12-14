"use client";

import { Camera, ClipboardList, Target, Users } from "lucide-react";
import { SubjectPhotoManager } from "@/components/shared/subject-photo-manager";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TeachingAssessmentsPreviewTab } from "@/features/teaching/components/teaching-assessments-preview-tab";
import { TeachingObjectivesTab } from "@/features/teaching/components/teaching-objectives-tab";
import { TeachingStudentsTab } from "@/features/teaching/components/teaching-students-tab";
import type { TeachingAssignmentDetailData } from "@/features/teaching/types/teaching.types";

interface TeachingDetailTabsProps {
  detail: TeachingAssignmentDetailData;
  termId: string | null;
  termName: string;
  canManageObjectives: boolean;
  canWritePhotos: boolean;
}

export function TeachingDetailTabs({
  detail,
  termId,
  termName,
  canManageObjectives,
  canWritePhotos,
}: TeachingDetailTabsProps): React.JSX.Element {
  const showPhotosTab = detail.isEarlyChildhood && Boolean(termId);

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
        {showPhotosTab ? (
          <TabsTrigger value="photos" className="gap-1.5">
            <Camera className="size-4" />
            <span>Foto Dokumentasi ({detail.documentationPhotos.length})</span>
          </TabsTrigger>
        ) : null}
      </TabsList>

      <TabsContent value="students">
        <TeachingStudentsTab students={detail.students} />
      </TabsContent>

      <TabsContent value="objectives">
        <TeachingObjectivesTab
          teachingAssignmentId={detail.id}
          gradeLevelName={detail.classGroup.gradeLevelName}
          parallelClassNames={detail.parallelClassNames}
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

      {showPhotosTab && termId ? (
        <TabsContent value="photos">
          <SubjectPhotoManager
            key={`teaching-photos:${detail.id}:${termId}`}
            teachingAssignmentId={detail.id}
            termId={termId}
            subjectName={detail.subject.name}
            students={detail.students.map((s) => ({
              id: s.studentId,
              rollNumber: s.rollNumber,
              fullName: s.fullName,
              nis: s.nis,
            }))}
            initialPhotos={detail.documentationPhotos}
            canWrite={canWritePhotos}
          />
        </TabsContent>
      ) : null}
    </Tabs>
  );
}
