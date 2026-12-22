"use client";

import { Camera } from "lucide-react";
import { useRef } from "react";
import { EmptyState } from "@/components/feedback/empty-state";
import { ConfirmDialog } from "@/components/portal/confirm-dialog";
import { SubjectPhotoCard } from "@/components/shared/subject-photo-card";
import {
  SubjectPhotoStudentList,
  type PhotoStudentOption,
} from "@/components/shared/subject-photo-student-list";
import { SubjectPhotoUploadBar } from "@/components/shared/subject-photo-upload-bar";
import { Card } from "@/components/ui/card";
import { useSubjectPhotos } from "@/hooks/use-subject-photos";
import {
  canAddStudentPhoto,
  MAX_PHOTOS_PER_STUDENT_SUBJECT,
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
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const {
    setSelectedStudentId,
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

  const quotaReached = !canAddStudentPhoto(studentPhotos.length);
  const remainingSlots = Math.max(0, MAX_PHOTOS_PER_STUDENT_SUBJECT - studentPhotos.length);

  function triggerUpload(): void {
    if (!isUploading && !quotaReached) {
      fileInputRef.current?.click();
    }
  }

  return (
    <Card padding="none" className="overflow-hidden">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        className="hidden"
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          e.target.value = "";
          if (files.length > 0) {
            void handleSelectFiles(files);
          }
        }}
      />

      <SubjectPhotoStudentList
        students={students}
        selectedStudentId={activeStudent.id}
        statsByStudent={statsByStudent}
        subjectName={subjectName}
        canWrite={canWrite}
        isUploading={isUploading}
        quotaReached={quotaReached}
        onSelect={setSelectedStudentId}
        onTriggerUpload={triggerUpload}
      />

      <div className="p-4 sm:p-5">
        {studentPhotos.length === 0 && canWrite ? (
          <SubjectPhotoUploadBar
            variant="empty"
            studentName={activeStudent.fullName}
            remainingSlots={remainingSlots}
            isUploading={isUploading}
            onTriggerUpload={triggerUpload}
            onDropFiles={(files) => {
              void handleSelectFiles(files);
            }}
          />
        ) : null}

        {studentPhotos.length === 0 && !canWrite ? (
          <EmptyState
            icon={<Camera className="size-6" />}
            title="Belum ada foto kegiatan"
            description="Belum ada dokumentasi foto yang diunggah untuk siswa ini."
          />
        ) : null}

        {studentPhotos.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {studentPhotos.map((photo, index) => (
              <SubjectPhotoCard
                key={photo.id}
                photo={photo}
                orderNumber={index + 1}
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
            {canWrite && !quotaReached ? (
              <SubjectPhotoUploadBar
                variant="tile"
                studentName={activeStudent.fullName}
                remainingSlots={remainingSlots}
                isUploading={isUploading}
                onTriggerUpload={triggerUpload}
                onDropFiles={(files) => {
                  void handleSelectFiles(files);
                }}
              />
            ) : null}
          </div>
        ) : null}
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
    </Card>
  );
}
