import { ArrowRight, ClipboardList } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/feedback/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { TeachingAssessmentPreviewItem } from "@/features/teaching/types/teaching.types";

interface TeachingAssessmentsPreviewTabProps {
  assignmentId: string;
  assessments: TeachingAssessmentPreviewItem[];
  totalStudents: number;
  termName: string;
}

export function TeachingAssessmentsPreviewTab({
  assignmentId,
  assessments,
  totalStudents,
  termName,
}: TeachingAssessmentsPreviewTabProps): React.JSX.Element {
  const gradebookHref = `/app/assessments?assignmentId=${assignmentId}`;

  if (assessments.length === 0) {
    return (
      <EmptyState
        icon={<ClipboardList className="size-6" />}
        title={`Belum ada asesmen pada semester ${termName}`}
        description="Buat kolom asesmen Formatif/Sumatif dan isi nilai siswa secara spreadsheet langsung di halaman Gradebook."
        action={
          <Button render={<Link href={gradebookHref} />}>
            <span>Buka Gradebook &amp; Input Nilai</span>
            <ArrowRight className="size-4" />
          </Button>
        }
      />
    );
  }

  return (
    <Card padding="none" className="overflow-hidden rounded-[24px] sm:rounded-[28px]">
      <CardHeader className="flex flex-row items-center justify-between gap-2 border-b border-border p-3 sm:p-4">
        <span className="truncate text-[13px] font-semibold text-foreground sm:text-sm">
          {assessments.length} Asesmen · {termName}
        </span>
        <Button size="sm" className="shrink-0" render={<Link href={gradebookHref} />}>
          <span>Gradebook</span>
          <ArrowRight />
        </Button>
      </CardHeader>

      <CardContent className="divide-y divide-border/70 p-0">
        {assessments.map((item) => (
          <div
            key={item.id}
            className="flex flex-col gap-2 px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-4 sm:py-3.5"
          >
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <p className="text-[13px] font-semibold text-foreground sm:text-sm">
                  {item.title}
                </p>
                <Badge
                  variant={item.purpose === "SUMMATIVE" ? "default" : "outline"}
                >
                  {item.purpose === "SUMMATIVE" ? "Sumatif" : "Formatif"}
                </Badge>
                {item.objectiveCodes.map((code) => (
                  <Badge key={code} variant="outline" className="text-[10px]">
                    {code}
                  </Badge>
                ))}
              </div>
              <p className="text-xs text-muted-foreground tabular-nums">
                {item.date} · Skor maksimal {item.maxScore}
              </p>
            </div>

            <Badge variant="outline" className="self-start sm:self-auto">
              {item.scoredCount}/{totalStudents} nilai terisi
            </Badge>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
