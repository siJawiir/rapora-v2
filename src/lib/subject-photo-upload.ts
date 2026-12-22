import imageCompression from "browser-image-compression";
import {
  MAX_PHOTOS_PER_STUDENT_SUBJECT,
  type SubjectPhotoItem,
} from "@/lib/subject-photo-helpers";

export interface UploadSubjectPhotoBatchResult {
  uploaded: SubjectPhotoItem[];
  autoHiddenByLimit: boolean;
  truncatedByQuota: number;
  errorMessage: string | null;
}

export async function uploadSubjectPhotoBatch(args: {
  files: File[];
  currentCount: number;
  teachingAssignmentId: string;
  termId: string;
  studentId: string;
  caption: string;
}): Promise<UploadSubjectPhotoBatchResult> {
  const remaining = MAX_PHOTOS_PER_STUDENT_SUBJECT - args.currentCount;
  if (remaining <= 0) {
    return {
      uploaded: [],
      autoHiddenByLimit: false,
      truncatedByQuota: args.files.length,
      errorMessage: `Maksimal ${MAX_PHOTOS_PER_STUDENT_SUBJECT} foto per siswa pada elemen ini.`,
    };
  }

  const batch = args.files.slice(0, remaining);
  const truncatedByQuota = Math.max(0, args.files.length - remaining);
  const uploaded: SubjectPhotoItem[] = [];
  let autoHiddenByLimit = false;
  let errorMessage: string | null = null;

  for (const rawFile of batch) {
    let compressed: File = rawFile;
    try {
      compressed = await imageCompression(rawFile, {
        maxSizeMB: 1.2,
        maxWidthOrHeight: 1600,
        useWebWorker: true,
      });
    } catch {
      compressed = rawFile;
    }
    const body = new FormData();
    body.set("file", compressed);
    body.set("teachingAssignmentId", args.teachingAssignmentId);
    body.set("termId", args.termId);
    body.set("studentId", args.studentId);
    if (args.caption.trim()) {
      body.set("caption", args.caption.trim());
    }
    body.set("showInReport", "true");

    const res = await fetch("/api/files/subject-photos", {
      method: "POST",
      body,
    });
    const json = (await res.json()) as {
      error?: string;
      photo?: SubjectPhotoItem;
      autoHiddenByLimit?: boolean;
    };

    if (!res.ok || !json.photo) {
      errorMessage = json.error ?? "Gagal mengunggah foto.";
      break;
    }

    uploaded.push(json.photo);
    if (json.autoHiddenByLimit) {
      autoHiddenByLimit = true;
    }
  }

  return {
    uploaded,
    autoHiddenByLimit,
    truncatedByQuota,
    errorMessage,
  };
}
