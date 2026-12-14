export const MAX_PHOTOS_PER_STUDENT_SUBJECT = 6;
export const MAX_REPORT_PHOTOS_PER_STUDENT_SUBJECT = 3;
export const MAX_PHOTO_UPLOAD_BYTES = 5 * 1024 * 1024;

export const ALLOWED_PHOTO_MIMES: ReadonlySet<string> = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export interface SubjectPhotoItem {
  id: string;
  fileId: string;
  studentId: string;
  url: string;
  caption: string | null;
  order: number;
  showInReport: boolean;
  createdAt: string;
}

export interface ReportCardSubjectPhoto {
  id: string;
  url: string;
  caption: string | null;
}

export function canAddStudentPhoto(currentCount: number): boolean {
  return currentCount < MAX_PHOTOS_PER_STUDENT_SUBJECT;
}

export function canEnableShowInReport(
  currentShownCount: number,
  currentlyShown: boolean
): boolean {
  return currentlyShown || currentShownCount < MAX_REPORT_PHOTOS_PER_STUDENT_SUBJECT;
}

export function resolvePhotoExtension(mime: string): "jpg" | "png" | "webp" | null {
  if (mime === "image/jpeg") return "jpg";
  if (mime === "image/png") return "png";
  if (mime === "image/webp") return "webp";
  return null;
}

export function buildSubjectPhotoUrl(fileId: string): string {
  return `/api/files/${fileId}`;
}

export function canUserReadSubjectPhoto(
  ctx: {
    schoolId: string;
    roleKeys: readonly string[];
    studentId?: string | null;
    linkedStudentIds?: readonly string[];
  },
  photo: {
    schoolId: string;
    studentId: string;
    showInReport: boolean;
  }
): boolean {
  if (ctx.schoolId !== photo.schoolId) return false;
  const isPortalOnly =
    ctx.roleKeys.length > 0 &&
    ctx.roleKeys.every((key) => key === "GUARDIAN" || key === "STUDENT");
  if (!isPortalOnly) return true;
  if (!photo.showInReport) return false;
  if (ctx.studentId && ctx.studentId === photo.studentId) return true;
  return Boolean(ctx.linkedStudentIds?.includes(photo.studentId));
}
