"use client";

import { User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { InputOption, type OptionItem } from "@/components/ui/input-option";
import { Scrollable } from "@/components/ui/scrollable";
import { MAX_REPORT_PHOTOS_PER_STUDENT_SUBJECT } from "@/lib/subject-photo-helpers";
import { cn } from "@/lib/utils";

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
  onSelect: (studentId: string) => void;
}

export function SubjectPhotoStudentList({
  students,
  selectedStudentId,
  statsByStudent,
  onSelect,
}: SubjectPhotoStudentListProps): React.JSX.Element {
  const selectOptions: OptionItem[] = students.map((student) => {
    const stat = statsByStudent.get(student.id) ?? { total: 0, shown: 0 };
    const prefix = student.rollNumber !== null ? `${student.rollNumber}. ` : "";
    return {
      value: student.id,
      label: `${prefix}${student.fullName}`,
      description: `${stat.total} foto · ${stat.shown}/${MAX_REPORT_PHOTOS_PER_STUDENT_SUBJECT} di rapor`,
    };
  });

  return (
    <div className="space-y-2">
      <div className="lg:hidden">
        <InputOption
          value={selectedStudentId}
          onValueChange={onSelect}
          options={selectOptions}
          placeholder="Pilih siswa..."
          searchPlaceholder="Cari nama siswa..."
          leftIcon={<User className="size-4" />}
        />
      </div>

      <div className="hidden rounded-xl border border-border bg-card p-2 lg:block">
        <p className="px-2 pb-1.5 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
          Daftar Siswa ({students.length})
        </p>
        <Scrollable className="max-h-[460px] pr-1">
          <div className="space-y-1">
            {students.map((student) => {
              const stat = statsByStudent.get(student.id) ?? { total: 0, shown: 0 };
              const active = student.id === selectedStudentId;
              return (
                <button
                  key={student.id}
                  type="button"
                  onClick={() => {
                    onSelect(student.id);
                  }}
                  className={cn(
                    "flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors",
                    active
                      ? "bg-primary/10 font-semibold text-primary"
                      : "text-foreground hover:bg-muted/70"
                  )}
                >
                  <span className="min-w-0 flex-1 truncate">
                    {student.rollNumber !== null ? `${student.rollNumber}. ` : ""}
                    {student.fullName}
                  </span>
                  <Badge
                    variant={stat.shown > 0 ? "success" : "outline"}
                    className="shrink-0 px-1.5 py-0 text-[10px] tabular-nums"
                  >
                    {stat.shown}/{MAX_REPORT_PHOTOS_PER_STUDENT_SUBJECT}
                  </Badge>
                </button>
              );
            })}
          </div>
        </Scrollable>
      </div>
    </div>
  );
}
