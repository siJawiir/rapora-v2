"use client";

import { ChevronLeft, ChevronRight, ImagePlus, Loader2, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { InputOption, type OptionItem } from "@/components/ui/input-option";
import {
  MAX_PHOTOS_PER_STUDENT_SUBJECT,
  MAX_REPORT_PHOTOS_PER_STUDENT_SUBJECT,
} from "@/lib/subject-photo-helpers";

export interface PhotoStudentOption {
  id: string;
  rollNumber: number | null;
  fullName: string;
  nis: string | null;
}

interface SubjectPhotoStudentListProps {
  students: PhotoStudentOption[];
  selectedStudentId: string;
  statsByStudent: ReadonlyMap<string, { total: number; shown: number }>;
  subjectName: string;
  canWrite: boolean;
  isUploading: boolean;
  quotaReached: boolean;
  onSelect: (studentId: string) => void;
  onTriggerUpload: () => void;
}

export function SubjectPhotoStudentList({
  students,
  selectedStudentId,
  statsByStudent,
  subjectName,
  canWrite,
  isUploading,
  quotaReached,
  onSelect,
  onTriggerUpload,
}: SubjectPhotoStudentListProps): React.JSX.Element {
  const activeIndex = Math.max(
    0,
    students.findIndex((s) => s.id === selectedStudentId)
  );
  const prevStudent = activeIndex > 0 ? students.at(activeIndex - 1) : undefined;
  const nextStudent =
    activeIndex < students.length - 1 ? students.at(activeIndex + 1) : undefined;
  const activeStat = statsByStudent.get(selectedStudentId) ?? { total: 0, shown: 0 };

  const selectOptions: OptionItem[] = students.map((student, idx) => {
    const stat = statsByStudent.get(student.id) ?? { total: 0, shown: 0 };
    const prefix = String(student.rollNumber ?? idx + 1).padStart(2, "0");
    return {
      value: student.id,
      label: `${prefix}. ${student.fullName}`,
      description: `${stat.total} foto · ${stat.shown}/${MAX_REPORT_PHOTOS_PER_STUDENT_SUBJECT} di rapor`,
    };
  });

  return (
    <div className="flex flex-col gap-3 border-b border-border/70 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <div className="min-w-0 flex-1 sm:max-w-xs">
          <InputOption
            value={selectedStudentId}
            onValueChange={(id) => {
              if (id) onSelect(id);
            }}
            options={selectOptions}
            clearable={false}
            size="sm"
            placeholder="Pilih siswa..."
            searchPlaceholder="Cari nama siswa..."
            leftIcon={<User className="size-3.5" />}
          />
        </div>
        {students.length > 1 ? (
          <div className="flex shrink-0 items-center gap-1">
            <Button
              type="button"
              size="icon-sm"
              variant="outline"
              disabled={!prevStudent}
              aria-label="Siswa sebelumnya"
              onClick={() => {
                if (prevStudent) onSelect(prevStudent.id);
              }}
            >
              <ChevronLeft className="size-4" />
            </Button>
            <Button
              type="button"
              size="icon-sm"
              variant="outline"
              disabled={!nextStudent}
              aria-label="Siswa berikutnya"
              onClick={() => {
                if (nextStudent) onSelect(nextStudent.id);
              }}
            >
              <ChevronRight className="size-4" />
            </Button>
            <span className="hidden pl-1 text-xs text-muted-foreground tabular-nums md:inline">
              {activeIndex + 1}/{students.length}
            </span>
          </div>
        ) : null}
      </div>

      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 sm:justify-end">
        <Badge
          variant={activeStat.shown > 0 ? "success" : "outline"}
          title={`Dokumentasi ${subjectName}`}
          className="tabular-nums"
        >
          {activeStat.shown}/{MAX_REPORT_PHOTOS_PER_STUDENT_SUBJECT} di rapor ·{" "}
          {activeStat.total}/{MAX_PHOTOS_PER_STUDENT_SUBJECT} foto
        </Badge>
        {canWrite ? (
          <Button
            type="button"
            size="sm"
            disabled={isUploading || quotaReached}
            onClick={onTriggerUpload}
          >
            {isUploading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <ImagePlus className="size-4" />
            )}
            <span>{quotaReached ? "Kuota Penuh" : "Unggah Foto"}</span>
          </Button>
        ) : null}
      </div>
    </div>
  );
}
