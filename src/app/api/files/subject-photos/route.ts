import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { isEarlyChildhoodScope } from "@/config/education-levels";
import {
  buildSubjectPhotoUrl,
  canAddStudentPhoto,
  canEnableShowInReport,
  MAX_PHOTO_UPLOAD_BYTES,
  resolvePhotoExtension,
  type SubjectPhotoItem,
} from "@/lib/subject-photo-helpers";
import { getServerAuthContext } from "@/server/auth/session";
import {
  canCompileClassReport,
  canWriteTeachingAssignment,
} from "@/server/authz/permissions";
import { prisma, recordAuditLog } from "@/server/db/prisma";
import {
  processUploadedImage,
  type ProcessedImageResult,
} from "@/server/storage/image-processor";
import { uploadPrivateFile } from "@/server/storage/r2";

export const runtime = "nodejs";

const uploadMetaSchema = z.object({
  teachingAssignmentId: z.uuid(),
  termId: z.uuid(),
  studentId: z.uuid(),
});

interface ParsedPhotoUpload {
  file: File;
  ext: "jpg" | "png" | "webp";
  teachingAssignmentId: string;
  termId: string;
  studentId: string;
  caption: string | null;
  requestedShowInReport: boolean;
}

function readFormString(formData: FormData, key: string): string {
  const val = formData.get(key);
  return typeof val === "string" ? val : "";
}

function jsonError(message: string, status: number): NextResponse {
  return NextResponse.json({ error: message }, { status });
}

async function parseUploadRequest(
  request: Request
): Promise<ParsedPhotoUpload | NextResponse> {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return jsonError("Format unggahan tidak valid.", 400);
  }

  const fileEntry = formData.get("file");
  if (!(fileEntry instanceof File)) {
    return jsonError("Berkas foto wajib dipilih.", 400);
  }

  const ext = resolvePhotoExtension(fileEntry.type);
  if (!ext) {
    return jsonError("Format foto harus JPEG, PNG, atau WebP.", 400);
  }
  if (fileEntry.size <= 0 || fileEntry.size > MAX_PHOTO_UPLOAD_BYTES) {
    return jsonError("Ukuran foto harus lebih dari 0 B dan maksimal 5 MB.", 400);
  }

  const metaParsed = uploadMetaSchema.safeParse({
    teachingAssignmentId: readFormString(formData, "teachingAssignmentId"),
    termId: readFormString(formData, "termId"),
    studentId: readFormString(formData, "studentId"),
  });
  if (!metaParsed.success) {
    return jsonError("Parameter penugasan, semester, atau siswa tidak valid.", 400);
  }

  const rawCaption = readFormString(formData, "caption").trim();
  return {
    file: fileEntry,
    ext,
    teachingAssignmentId: metaParsed.data.teachingAssignmentId,
    termId: metaParsed.data.termId,
    studentId: metaParsed.data.studentId,
    caption: rawCaption ? rawCaption.slice(0, 160) : null,
    requestedShowInReport: readFormString(formData, "showInReport") !== "false",
  };
}

async function persistSubjectPhoto(args: {
  schoolId: string;
  userId: string;
  upload: ParsedPhotoUpload;
  processed: ProcessedImageResult;
  showInReport: boolean;
  order: number;
}): Promise<SubjectPhotoItem> {
  const { schoolId, userId, upload, processed, showInReport, order } = args;
  const key = `schools/${schoolId}/subject-photos/${upload.teachingAssignmentId}/${upload.studentId}/${randomUUID()}.${processed.extension}`;
  const stored = await uploadPrivateFile({
    key,
    body: processed.buffer,
    contentType: processed.contentType,
  });
  const baseName = (upload.file.name || "photo").replace(/\.[^.]+$/, "");
  const filename = `${baseName}.${processed.extension}`;

  const created = await prisma.$transaction(async (tx) => {
    const fileObj = await tx.fileObject.create({
      data: {
        schoolId,
        bucket: stored.bucket,
        key: stored.key,
        filename,
        mime: processed.contentType,
        size: processed.buffer.byteLength,
        visibility: "PRIVATE",
        entityType: "SubjectDocumentationPhoto",
        entityId: upload.teachingAssignmentId,
        uploadedById: userId,
      },
    });
    return tx.subjectDocumentationPhoto.create({
      data: {
        schoolId,
        teachingAssignmentId: upload.teachingAssignmentId,
        termId: upload.termId,
        studentId: upload.studentId,
        fileId: fileObj.id,
        caption: upload.caption,
        order,
        showInReport,
        uploadedById: userId,
      },
    });
  });

  await recordAuditLog({
    schoolId,
    actorId: userId,
    action: "subject_photo.upload",
    entityType: "SubjectDocumentationPhoto",
    entityId: created.id,
    after: {
      teachingAssignmentId: upload.teachingAssignmentId,
      studentId: upload.studentId,
      termId: upload.termId,
      showInReport,
    },
  });

  return {
    id: created.id,
    fileId: created.fileId,
    studentId: created.studentId,
    url: buildSubjectPhotoUrl(created.fileId),
    caption: created.caption,
    order: created.order,
    showInReport: created.showInReport,
    createdAt: created.createdAt.toISOString(),
  };
}

export async function POST(request: Request): Promise<NextResponse> {
  const ctx = await getServerAuthContext();
  if (!ctx) {
    return jsonError("Sesi tidak ditemukan. Silakan masuk kembali.", 401);
  }

  const parsed = await parseUploadRequest(request);
  if (parsed instanceof NextResponse) return parsed;

  const [ta, term] = await Promise.all([
    prisma.teachingAssignment.findFirst({
      where: { id: parsed.teachingAssignmentId, schoolId: ctx.schoolId },
      include: { classGroup: { include: { gradeLevel: { select: { phase: true } } } } },
    }),
    prisma.term.findFirst({
      where: { id: parsed.termId, schoolId: ctx.schoolId },
      select: { id: true },
    }),
  ]);

  if (!ta) return jsonError("Penugasan mengajar tidak ditemukan.", 404);
  if (!term) return jsonError("Semester tidak ditemukan.", 404);

  const canWrite =
    canWriteTeachingAssignment(ctx, ta.id) ||
    canCompileClassReport(ctx, ta.classGroupId);
  if (!canWrite) {
    return jsonError("Anda tidak berhak mengunggah foto pada rombel ini.", 403);
  }
  if (!isEarlyChildhoodScope(ctx.school.level, ta.classGroup.gradeLevel.phase)) {
    return jsonError("Foto dokumentasi per siswa hanya tersedia untuk jenjang PAUD / TK / RA.", 400);
  }

  const enrollment = await prisma.enrollment.findFirst({
    where: { schoolId: ctx.schoolId, classGroupId: ta.classGroupId, studentId: parsed.studentId, status: "ACTIVE" },
    select: { id: true },
  });
  if (!enrollment) {
    return jsonError("Siswa tidak terdaftar aktif pada rombel ini.", 400);
  }

  const existing = await prisma.subjectDocumentationPhoto.findMany({
    where: { schoolId: ctx.schoolId, teachingAssignmentId: ta.id, termId: term.id, studentId: parsed.studentId },
    select: { id: true, showInReport: true, order: true },
  });
  if (!canAddStudentPhoto(existing.length)) {
    return jsonError("Maksimal 6 foto per siswa per mapel pada semester ini.", 400);
  }

  let processed: ProcessedImageResult;
  try {
    const rawBuffer = Buffer.from(await parsed.file.arrayBuffer());
    processed = await processUploadedImage(rawBuffer, {
      maxDimension: 1600,
      quality: 82,
    });
  } catch {
    return jsonError("Berkas foto tidak valid atau rusak.", 400);
  }

  const shownCount = existing.filter((p) => p.showInReport).length;
  const effectiveShowInReport =
    parsed.requestedShowInReport && canEnableShowInReport(shownCount, false);
  const nextOrder = existing.reduce((max, p) => Math.max(max, p.order), -1) + 1;

  const photo = await persistSubjectPhoto({
    schoolId: ctx.schoolId,
    userId: ctx.userId,
    upload: parsed,
    processed,
    showInReport: effectiveShowInReport,
    order: nextOrder,
  });

  revalidatePath(`/app/teaching/${ta.id}`);

  return NextResponse.json(
    { photo, autoHiddenByLimit: parsed.requestedShowInReport && !effectiveShowInReport },
    { status: 201 }
  );
}
