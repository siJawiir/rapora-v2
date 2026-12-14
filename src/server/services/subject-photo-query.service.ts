import {
  buildSubjectPhotoUrl,
  MAX_REPORT_PHOTOS_PER_STUDENT_SUBJECT,
  type ReportCardSubjectPhoto,
  type SubjectPhotoItem,
} from "@/lib/subject-photo-helpers";
import { prisma } from "@/server/db/prisma";

export async function listAssignmentStudentPhotos(args: {
  schoolId: string;
  teachingAssignmentId: string;
  termId: string;
}): Promise<SubjectPhotoItem[]> {
  const rows = await prisma.subjectDocumentationPhoto.findMany({
    where: {
      schoolId: args.schoolId,
      teachingAssignmentId: args.teachingAssignmentId,
      termId: args.termId,
    },
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
  });

  return rows.map((p) => ({
    id: p.id,
    fileId: p.fileId,
    studentId: p.studentId,
    url: buildSubjectPhotoUrl(p.fileId),
    caption: p.caption,
    order: p.order,
    showInReport: p.showInReport,
    createdAt: p.createdAt.toISOString(),
  }));
}

export async function loadStudentReportPhotosBySubject(args: {
  schoolId: string;
  studentId: string;
  termId: string;
  classGroupId: string;
}): Promise<Map<string, ReportCardSubjectPhoto[]>> {
  const rawPhotos = await prisma.subjectDocumentationPhoto.findMany({
    where: {
      schoolId: args.schoolId,
      studentId: args.studentId,
      termId: args.termId,
      showInReport: true,
      teachingAssignment: { classGroupId: args.classGroupId },
    },
    include: {
      teachingAssignment: { select: { subjectId: true } },
    },
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
  });

  const photosBySubjectId = new Map<string, ReportCardSubjectPhoto[]>();
  for (const photo of rawPhotos) {
    const subjectId = photo.teachingAssignment.subjectId;
    const list = photosBySubjectId.get(subjectId) ?? [];
    if (list.length >= MAX_REPORT_PHOTOS_PER_STUDENT_SUBJECT) continue;
    list.push({
      id: photo.id,
      url: buildSubjectPhotoUrl(photo.fileId),
      caption: photo.caption,
    });
    photosBySubjectId.set(subjectId, list);
  }
  return photosBySubjectId;
}
