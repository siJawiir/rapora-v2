"use client";

import { Camera } from "lucide-react";
import { EmptyState } from "@/components/feedback/empty-state";
import { ConfirmDialog } from "@/components/portal/confirm-dialog";
import { SubjectPhotoCard } from "@/components/shared/subject-photo-card";
import {
  SubjectPhotoStudentList,
  type PhotoStudentOption,
} from "@/components/shared/subject-photo-student-list";
import { SubjectPhotoUploadBar } from "@/components/shared/subject-photo-upload-bar";
import { Badge } from "@/components/ui/badge";
import { useSubjectPhotos } from "@/hooks/use-subject-photos";
import {
  canAddStudentPhoto,
  MAX_PHOTOS_PER_STUDENT_SUBJECT,
  MAX_REPORT_PHOTOS_PER_STUDENT_SUBJECT,
  type SubjectPhotoItem,
} from "@/lib/subject-photo-helpers";

interface SubjectPhotoManagerProps {
  teachingAssignmentId: string;
  termId: string;
  subjectName: string;
  students: PhotoStudentOption[];
  initialPhotos: SubjectPhotoItem[];
  canWrite: boolean;
}

export function SubjectPhotoManager({
  teachingAssignmentId,
  termId,
  subjectName,
  students,
  initialPhotos,
  canWrite,
}: SubjectPhotoManagerProps): React.JSX.Element {
  const {
    setSelectedStudentId,
    captionDraft,
    setCaptionDraft,
    isUploading,
    isPending,
    deleteTarget,
    setDeleteTarget,
    statsByStudent,
    activeStudent,
    studentPhotos,
    handleSelectFiles,
    handleSaveCaption,
    handleToggleReport,
    handleMove,
    confirmDelete,
  } = useSubjectPhotos({
    teachingAssignmentId,
    termId,
    students,
    initialPhotos,
  });

  if (!activeStudent) {
    return (
      <EmptyState
        icon={<Camera className="size-6" />}
        title="Belum ada siswa aktif"
        description="Tambahkan siswa pada rombel terlebih dahulu untuk mengunggah foto kegiatan."
      />
    );
  }

  const shownCount = studentPhotos.filter((p) => p.showInReport).length;
  const quotaReached = !canAddStudentPhoto(studentPhotos.length);

  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[240px_minmax(0,1fr)]">
      <SubjectPhotoStudentList
        students={students}
        selectedStudentId={activeStudent.id}
        statsByStudent={statsByStudent}
        onSelect={setSelectedStudentId}
      />

      <div className="min-w-0 space-y-3 rounded-xl border border-border bg-card p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
          <div>
            <h3 className="text-sm font-semibold text-foreground">{activeStudent.fullName}</h3>
            <p className="text-xs text-muted-foreground">
              Dokumentasi {subjectName} · Maks. {MAX_REPORT_PHOTOS_PER_STUDENT_SUBJECT} foto terbaik tampil di rapor
            </p>
          </div>
          <Badge variant="outline" className="tabular-nums">
            {studentPhotos.length}/{MAX_PHOTOS_PER_STUDENT_SUBJECT} foto · {shownCount}/{MAX_REPORT_PHOTOS_PER_STUDENT_SUBJECT} di rapor
          </Badge>
        </div>

        {canWrite ? (
          <SubjectPhotoUploadBar
            captionDraft={captionDraft}
            isUploading={isUploading}
            quotaReached={quotaReached}
            onCaptionChange={setCaptionDraft}
            onSelectFiles={(files) => {
              void handleSelectFiles(files);
            }}
          />
        ) : null}

        {studentPhotos.length === 0 ? (
          <EmptyState
            icon={<Camera className="size-6" />}
            title="Belum ada foto kegiatan"
            description="Unggah foto aktivitas belajar anak untuk ditampilkan pada kartu elemen rapor PAUD/TK."
          />
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {studentPhotos.map((photo, index) => (
              <SubjectPhotoCard
                key={photo.id}
                photo={photo}
                canWrite={canWrite}
                canMoveUp={index > 0}
                canMoveDown={index < studentPhotos.length - 1}
                isBusy={isPending || isUploading}
                onSaveCaption={handleSaveCaption}
                onToggleReport={handleToggleReport}
                onMove={handleMove}
                onRequestDelete={setDeleteTarget}
              />
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Hapus Foto Dokumentasi?"
        description="Foto yang dihapus akan dihilangkan dari galeri dan tidak akan tampil pada rapor siswa."
        isLoading={isPending}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
