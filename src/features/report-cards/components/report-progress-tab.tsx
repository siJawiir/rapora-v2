"use client";

import { FileCheck2, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { EmptyState } from "@/components/feedback/empty-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ListSearchInput } from "@/components/ui/pagination-bar";
import { transitionReportCardsAction } from "@/features/report-cards/actions/report-workflow.actions";
import { ReportCardEditorDialog } from "@/features/report-cards/components/report-card-editor-dialog";
import { ReportCardRow } from "@/features/report-cards/components/report-card-row";
import { ReportQaDialog } from "@/features/report-cards/components/report-qa-dialog";
import { ReportSubjectStrip } from "@/features/report-cards/components/report-subject-strip";
import { ReportWorkflowBanner } from "@/features/report-cards/components/report-workflow-banner";
import type {
  ReportCardItem,
  SubjectSubmissionItem,
} from "@/features/report-cards/types/report-card.types";
import type { ReportCardWorkflowStatus } from "@/features/report-cards/workflow";

interface ReportProgressTabProps {
  periodId: string;
  totalStudentsCount: number;
  submissions: SubjectSubmissionItem[];
  cards: ReportCardItem[];
  uncompiledStudentCount: number;
  canCompile: boolean;
  canApprove: boolean;
  canPublish: boolean;
  isCompiling: boolean;
  myAssignmentIds: readonly string[];
  onCompileClass: () => void;
}

function summarizeReportCards(
  cards: readonly ReportCardItem[],
  submissions: readonly SubjectSubmissionItem[]
) {
  return {
    inReviewIds: cards
      .filter((c) => c.status === "IN_REVIEW" || c.status === "REVISION_REQUESTED")
      .map((c) => c.id),
    submittedIds: cards.filter((c) => c.status === "SUBMITTED").map((c) => c.id),
    approvedIds: cards.filter((c) => c.status === "APPROVED").map((c) => c.id),
    publishedCount: cards.filter((c) => c.status === "PUBLISHED").length,
    missingNotesCount: cards.filter((c) => !c.homeroomNote?.trim()).length,
    submittedSubjectsCount: submissions.filter((s) => s.submissionStatus === "SUBMITTED").length,
  };
}

export function ReportProgressTab({
  periodId,
  totalStudentsCount,
  submissions,
  cards,
  uncompiledStudentCount,
  canCompile,
  canApprove,
  canPublish,
  isCompiling,
  myAssignmentIds,
  onCompileClass,
}: ReportProgressTabProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [search, setSearch] = useState("");
  const [showSubjects, setShowSubjects] = useState(() => cards.length === 0);
  const [editingCard, setEditingCard] = useState<ReportCardItem | null>(null);
  const [qaOpen, setQaOpen] = useState(false);

  const filteredCards = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return cards;
    return cards.filter(
      (c) => c.fullName.toLowerCase().includes(q) || (c.nis?.toLowerCase().includes(q) ?? false)
    );
  }, [cards, search]);

  const metrics = useMemo(() => summarizeReportCards(cards, submissions), [cards, submissions]);

  function runBatchTransition(ids: string[], toStatus: ReportCardWorkflowStatus, successText: string): void {
    if (ids.length === 0) return;
    startTransition(async () => {
      const res = await transitionReportCardsAction({ reportCardIds: ids, toStatus });
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      toast.success(successText);
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      <ReportWorkflowBanner
        submittedSubjectsCount={metrics.submittedSubjectsCount}
        totalSubjectsCount={submissions.length}
        compiledCount={cards.length}
        totalStudentsCount={totalStudentsCount}
        uncompiledStudentCount={uncompiledStudentCount}
        missingNotesCount={metrics.missingNotesCount}
        inReviewCount={metrics.inReviewIds.length}
        submittedCount={metrics.submittedIds.length}
        approvedCount={metrics.approvedIds.length}
        publishedCount={metrics.publishedCount}
        canCompile={canCompile}
        canApprove={canApprove}
        canPublish={canPublish}
        isCompiling={isCompiling}
        isTransitioning={isPending}
        showSubjects={showSubjects}
        onToggleSubjects={() => { setShowSubjects((prev) => !prev); }}
        onCompileClass={onCompileClass}
        onSubmitToPrincipal={() => {
          runBatchTransition(metrics.inReviewIds, "SUBMITTED", `${metrics.inReviewIds.length} rapor diajukan ke Kepala Sekolah.`);
        }}
        onApproveAll={() => {
          runBatchTransition(metrics.submittedIds, "APPROVED", `${metrics.submittedIds.length} rapor disetujui Kepala Sekolah.`);
        }}
        onPublishAll={() => {
          runBatchTransition(metrics.approvedIds, "PUBLISHED", `${metrics.approvedIds.length} rapor resmi diterbitkan untuk orang tua.`);
        }}
      />

      {showSubjects ? (
        <ReportSubjectStrip
          reportPeriodId={periodId}
          submissions={submissions}
          canSubmitAll={canCompile || canApprove}
          myAssignmentIds={myAssignmentIds}
        />
      ) : null}

      {cards.length === 0 ? (
        <EmptyState
          icon={<FileCheck2 className="size-6" />}
          title="Rapor siswa belum ditarik"
          description='Klik tombol "Tarik Nilai ke Rapor" di atas untuk mengumpulkan nilai penilaian, absensi, kokurikuler, dan ekskul siswa secara otomatis.'
        />
      ) : (
        <Card className="overflow-hidden">
          <CardHeader className="flex flex-col gap-2.5 border-b border-border p-3.5 sm:flex-row sm:items-center sm:justify-between sm:p-4">
            <ListSearchInput value={search} onChange={setSearch} placeholder="Cari nama atau NIS siswa..." totalCount={filteredCards.length} />
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => { setQaOpen(true); }}
              className="gap-1.5 self-start text-xs sm:self-auto"
            >
              <Sparkles className="size-3.5 text-primary" />
              <span>AI QA Check Rapor</span>
            </Button>
          </CardHeader>
          <CardContent className="divide-y divide-border/70 p-0">
            {filteredCards.map((card, idx) => (
              <ReportCardRow key={card.id} card={card} index={idx} periodId={periodId} canCompile={canCompile} onEdit={setEditingCard} />
            ))}
          </CardContent>
        </Card>
      )}

      {editingCard ? (
        <ReportCardEditorDialog key={editingCard.id} open={Boolean(editingCard)} onOpenChange={(next) => { if (!next) setEditingCard(null); }} card={editingCard} />
      ) : null}

      <ReportQaDialog open={qaOpen} onOpenChange={setQaOpen} cards={cards} onEditStudentCard={setEditingCard} />
    </div>
  );
}
