"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import type { PhotoStudentOption } from "@/components/shared/subject-photo-student-list";
import {
  MAX_PHOTOS_PER_STUDENT_SUBJECT,
  MAX_REPORT_PHOTOS_PER_STUDENT_SUBJECT,
  type SubjectPhotoItem,
} from "@/lib/subject-photo-helpers";
import { uploadSubjectPhotoBatch } from "@/lib/subject-photo-upload";
import {
  deleteSubjectPhotoAction,
  reorderSubjectPhotoAction,
  updateSubjectPhotoAction,
} from "@/server/actions/subject-photo.actions";

export interface UseSubjectPhotosReturn {
  photos: SubjectPhotoItem[];
  selectedStudentId: string;
  setSelectedStudentId: (id: string) => void;
  captionDraft: string;
  setCaptionDraft: (caption: string) => void;
  isUploading: boolean;
  isPending: boolean;
  deleteTarget: SubjectPhotoItem | null;
  setDeleteTarget: (target: SubjectPhotoItem | null) => void;
  statsByStudent: Map<string, { total: number; shown: number }>;
  activeStudent: PhotoStudentOption | null;
  studentPhotos: SubjectPhotoItem[];
  handleSelectFiles: (files: File[]) => Promise<void>;
  handleSaveCaption: (id: string, caption: string) => void;
  handleToggleReport: (id: string, next: boolean) => void;
  handleMove: (id: string, direction: "up" | "down") => void;
  confirmDelete: () => void;
}

function computePhotoStats(
  photos: readonly SubjectPhotoItem[]
): Map<string, { total: number; shown: number }> {
  const map = new Map<string, { total: number; shown: number }>();
  for (const p of photos) {
    const cur = map.get(p.studentId) ?? { total: 0, shown: 0 };
    cur.total++;
    if (p.showInReport) cur.shown++;
    map.set(p.studentId, cur);
  }
  return map;
}

function swapPhotoOrder(
  photos: SubjectPhotoItem[],
  currentPhoto: SubjectPhotoItem,
  swapPhoto: SubjectPhotoItem
): SubjectPhotoItem[] {
  return photos.map((p) => {
    if (p.id === currentPhoto.id) return { ...p, order: swapPhoto.order };
    if (p.id === swapPhoto.id) return { ...p, order: currentPhoto.order };
    return p;
  });
}

export function useSubjectPhotos(args: {
  teachingAssignmentId: string;
  termId: string;
  students: PhotoStudentOption[];
  initialPhotos: SubjectPhotoItem[];
}): UseSubjectPhotosReturn {
  const router = useRouter();
  const [photos, setPhotos] = useState<SubjectPhotoItem[]>(args.initialPhotos);
  const [selectedStudentId, setSelectedStudentId] = useState<string>(
    () => args.students.at(0)?.id ?? ""
  );
  const [captionDraft, setCaptionDraft] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [deleteTarget, setDeleteTarget] = useState<SubjectPhotoItem | null>(null);

  const statsByStudent = useMemo(() => computePhotoStats(photos), [photos]);
  const activeStudent =
    args.students.find((s) => s.id === selectedStudentId) ?? args.students.at(0) ?? null;

  const studentPhotos = useMemo(() => {
    if (!activeStudent) return [];
    return photos
      .filter((p) => p.studentId === activeStudent.id)
      .sort((a, b) => a.order - b.order);
  }, [photos, activeStudent]);

  async function handleSelectFiles(files: File[]): Promise<void> {
    if (!activeStudent) return;
    setIsUploading(true);
    try {
      const result = await uploadSubjectPhotoBatch({
        files,
        currentCount: studentPhotos.length,
        teachingAssignmentId: args.teachingAssignmentId,
        termId: args.termId,
        studentId: activeStudent.id,
        caption: captionDraft,
      });
      if (result.truncatedByQuota > 0 && result.uploaded.length > 0) {
        toast.info(`Maksimal ${MAX_PHOTOS_PER_STUDENT_SUBJECT} foto per siswa; sisa berkas dilewati.`);
      }
      if (result.errorMessage) toast.error(result.errorMessage);
      if (result.uploaded.length > 0) {
        setPhotos((prev) => [...prev, ...result.uploaded]);
        setCaptionDraft("");
        toast.success(
          result.autoHiddenByLimit
            ? `${result.uploaded.length} foto tersimpan. Sebagian ditandai non-tampil karena batas ${MAX_REPORT_PHOTOS_PER_STUDENT_SUBJECT} foto rapor.`
            : `${result.uploaded.length} foto kegiatan berhasil diunggah.`
        );
        router.refresh();
      }
    } finally {
      setIsUploading(false);
    }
  }

  function handleSaveCaption(id: string, caption: string): void {
    startTransition(async () => {
      const res = await updateSubjectPhotoAction({ id, caption });
      if (res.serverError) { toast.error(res.serverError); return; }
      setPhotos((prev) => prev.map((p) => (p.id === id ? { ...p, caption: caption || null } : p)));
      toast.success("Keterangan foto diperbarui.");
      router.refresh();
    });
  }

  function handleToggleReport(id: string, next: boolean): void {
    startTransition(async () => {
      const res = await updateSubjectPhotoAction({ id, showInReport: next });
      if (res.serverError) { toast.error(res.serverError); return; }
      setPhotos((prev) => prev.map((p) => (p.id === id ? { ...p, showInReport: next } : p)));
      router.refresh();
    });
  }

  function handleMove(id: string, direction: "up" | "down"): void {
    const idx = studentPhotos.findIndex((p) => p.id === id);
    const swapIdx = direction === "up" ? idx - 1 : idx + 1;
    if (idx === -1 || swapIdx < 0 || swapIdx >= studentPhotos.length) return;
    const currentPhoto = studentPhotos[idx];
    const swapPhoto = studentPhotos[swapIdx];
    startTransition(async () => {
      const res = await reorderSubjectPhotoAction({ id, direction });
      if (res.serverError) { toast.error(res.serverError); return; }
      setPhotos((prev) => swapPhotoOrder(prev, currentPhoto, swapPhoto));
      router.refresh();
    });
  }

  function confirmDelete(): void {
    if (!deleteTarget) return;
    const targetId = deleteTarget.id;
    startTransition(async () => {
      const res = await deleteSubjectPhotoAction({ id: targetId });
      if (res.serverError) { toast.error(res.serverError); return; }
      setPhotos((prev) => prev.filter((p) => p.id !== targetId));
      setDeleteTarget(null);
      toast.success("Foto dokumentasi dihapus.");
      router.refresh();
    });
  }

  return {
    photos,
    selectedStudentId,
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
  };
}
