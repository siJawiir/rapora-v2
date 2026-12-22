"use client";

import { Award, ClipboardList, Sparkles } from "lucide-react";
import { parseAsString, useQueryStates } from "nuqs";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CocurricularPanel } from "@/features/assessment/components/cocurricular-panel";
import { ExtracurricularPanel } from "@/features/assessment/components/extracurricular-panel";
import { GradebookPanel } from "@/features/assessment/components/gradebook-panel";
import type {
  AssessmentAssignmentOption,
  CocurricularPageData,
  ExtracurricularPageData,
  GradebookPayload,
} from "@/features/assessment/types/assessment.types";

interface AssessmentsWorkspaceProps {
  activeTab: "gradebook" | "cocurricular" | "extracurricular";
  academicYearId: string;
  termId: string;
  isMadrasah: boolean;
  assignments: AssessmentAssignmentOption[];
  gradebook: GradebookPayload | null;
  cocurricular: CocurricularPageData;
  extracurricular: ExtracurricularPageData;
  hasExplicitAssignment: boolean;
  hasExplicitActivity: boolean;
  hasExplicitExtra: boolean;
  canWriteGradebook: boolean;
  canManageCocurricular: boolean;
  canWriteCocurricular: boolean;
  canManageExtracurricular: boolean;
  canWriteExtracurricular: boolean;
}

export function AssessmentsWorkspace({
  activeTab,
  academicYearId,
  termId,
  isMadrasah,
  assignments,
  gradebook,
  cocurricular,
  extracurricular,
  hasExplicitAssignment,
  hasExplicitActivity,
  hasExplicitExtra,
  canWriteGradebook,
  canManageCocurricular,
  canWriteCocurricular,
  canManageExtracurricular,
  canWriteExtracurricular,
}: AssessmentsWorkspaceProps): React.JSX.Element {
  const [, setQuery] = useQueryStates(
    {
      tab: parseAsString,
      assignmentId: parseAsString,
      activityId: parseAsString,
      classId: parseAsString,
      extraId: parseAsString,
    },
    { shallow: false }
  );

  function pushQuery(updates: Record<string, string | null | undefined>): void {
    void setQuery({
      tab: updates.tab !== undefined ? updates.tab : activeTab,
      assignmentId:
        updates.assignmentId !== undefined
          ? updates.assignmentId
          : (gradebook?.assignment.id ?? null),
      activityId:
        updates.activityId !== undefined
          ? updates.activityId
          : (cocurricular.activeActivity?.id ?? null),
      classId:
        updates.classId !== undefined
          ? updates.classId
          : (cocurricular.activeClassGroup?.id ?? null),
      extraId:
        updates.extraId !== undefined
          ? updates.extraId
          : (extracurricular.activeExtracurricular?.id ?? null),
    });
  }

  return (
    <Tabs
      value={activeTab}
      onValueChange={(next) => {
        pushQuery({ tab: String(next) });
      }}
      className="space-y-4"
    >
      <TabsList>
        <TabsTrigger value="gradebook" className="gap-1.5">
          <ClipboardList className="size-4" />
          <span>Mapel</span>
        </TabsTrigger>
        <TabsTrigger value="cocurricular" className="gap-1.5">
          <Sparkles className="size-4" />
          <span>Kokurikuler</span>
        </TabsTrigger>
        <TabsTrigger value="extracurricular" className="gap-1.5">
          <Award className="size-4" />
          <span>Ekstrakurikuler</span>
        </TabsTrigger>
      </TabsList>

      <TabsContent value="gradebook">
        <GradebookPanel
          key={
            gradebook
              ? `${gradebook.assignment.id}:${gradebook.assessments.map((a) => a.id).join(",")}`
              : "empty"
          }
          assignments={assignments}
          payload={gradebook}
          termId={termId}
          hasExplicitSelection={hasExplicitAssignment}
          canWrite={canWriteGradebook}
          onSelectAssignment={(id) => {
            pushQuery({ tab: "gradebook", assignmentId: id });
          }}
        />
      </TabsContent>

      <TabsContent value="cocurricular">
        <CocurricularPanel
          key={`${cocurricular.activeActivity?.id ?? "none"}:${cocurricular.activeClassGroup?.id ?? "none"}`}
          data={cocurricular}
          termId={termId}
          isMadrasah={isMadrasah}
          hasExplicitSelection={hasExplicitActivity}
          canManage={canManageCocurricular}
          canWrite={canWriteCocurricular}
          onSelectActivity={(id) => {
            pushQuery({ tab: "cocurricular", activityId: id, classId: null });
          }}
          onSelectClass={(id) => {
            pushQuery({ tab: "cocurricular", classId: id });
          }}
        />
      </TabsContent>

      <TabsContent value="extracurricular">
        <ExtracurricularPanel
          key={`${extracurricular.activeExtracurricular?.id ?? "none"}:${extracurricular.members.length}`}
          data={extracurricular}
          academicYearId={academicYearId}
          termId={termId}
          hasExplicitSelection={hasExplicitExtra}
          canManage={canManageExtracurricular}
          canWrite={canWriteExtracurricular}
          onSelectExtra={(id) => {
            pushQuery({ tab: "extracurricular", extraId: id });
          }}
        />
      </TabsContent>
    </Tabs>
  );
}
