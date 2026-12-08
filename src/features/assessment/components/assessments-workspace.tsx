"use client";

import { Award, ClipboardList, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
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
  const router = useRouter();

  function pushQuery(updates: Record<string, string | undefined>): void {
    const params = new URLSearchParams();
    params.set("tab", updates.tab ?? activeTab);
    const assignId = updates.assignmentId ?? gradebook?.assignment.id;
    const actId = updates.activityId ?? cocurricular.activeActivity?.id;
    const clsId = updates.classId ?? cocurricular.activeClassGroup?.id;
    const extraId = updates.extraId ?? extracurricular.activeExtracurricular?.id;
    if (assignId) params.set("assignmentId", assignId);
    if (actId) params.set("activityId", actId);
    if (clsId) params.set("classId", clsId);
    if (extraId) params.set("extraId", extraId);
    router.push(`/app/assessments?${params.toString()}`);
  }

  return (
    <Tabs
      value={activeTab}
      onValueChange={(next) => { pushQuery({ tab: String(next) }); }}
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
            pushQuery({ tab: "cocurricular", activityId: id, classId: "" });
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
