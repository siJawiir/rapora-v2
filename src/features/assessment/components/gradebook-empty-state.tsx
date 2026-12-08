"use client";

import { ClipboardList, Plus } from "lucide-react";
import { EmptyState } from "@/components/feedback/empty-state";
import { Button } from "@/components/ui/button";
import type { AssessmentPresetKey } from "@/features/assessment/utils/assessment-ux-helpers";

interface GradebookEmptyStateProps {
  noAssessments: boolean;
  canWrite: boolean;
  onQuickCreate: (preset: AssessmentPresetKey) => void;
}

export function GradebookEmptyState({
  noAssessments,
  canWrite,
  onQuickCreate,
}: GradebookEmptyStateProps): React.JSX.Element {
  return (
    <EmptyState
      icon={<ClipboardList className="size-6" />}
      title={
        noAssessments
          ? "Belum ada penilaian pada semester ini"
          : "Belum ada siswa aktif di rombel ini"
      }
      description={
        noAssessments
          ? "Mulai dengan membuat 1 penilaian cepat di bawah ini lalu isi nilai siswa satu per satu atau tempel dari Excel."
          : "Masukkan siswa ke rombel melalui menu Rombel & Penugasan sebelum mengisi nilai."
      }
      action={
        noAssessments && canWrite ? (
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button onClick={() => { onQuickCreate("SUMMATIVE_TOPIC"); }}>
              <Plus className="size-4" />
              <span>Ulangan / Sumatif</span>
            </Button>
            <Button variant="outline" onClick={() => { onQuickCreate("PRACTICE_PROJECT"); }}>
              <span>Tugas / Praktik</span>
            </Button>
            <Button variant="outline" onClick={() => { onQuickCreate("MID_FINAL_EXAM"); }}>
              <span>PTS / SAS</span>
            </Button>
          </div>
        ) : undefined
      }
    />
  );
}
