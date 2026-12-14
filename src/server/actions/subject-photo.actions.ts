"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { canEnableShowInReport } from "@/lib/subject-photo-helpers";
import {
  ActionError,
  createAnyPermissionAction,
} from "@/server/actions/safe-action";
import {
  canCompileClassReport,
  canWriteTeachingAssignment,
  PERMISSIONS,
  type AuthzContext,
} from "@/server/authz/permissions";
import { prisma, recordAuditLog } from "@/server/db/prisma";
import { deletePrivateFile } from "@/server/storage/r2";

const photoWriteClient = createAnyPermissionAction([
  PERMISSIONS.ASSESSMENT_WRITE_OWN,
  PERMISSIONS.ASSESSMENT_MANAGE,
  PERMISSIONS.REPORT_COMPILE_OWN,
]);

const updateSubjectPhotoSchema = z.object({
  id: z.uuid(),
  caption: z.string().trim().max(160, "Keterangan maksimal 160 karakter.").optional(),
  showInReport: z.boolean().optional(),
});

const reorderSubjectPhotoSchema = z.object({
  id: z.uuid(),
  direction: z.enum(["up", "down"]),
});

const deleteSubjectPhotoSchema = z.object({
  id: z.uuid(),
});

async function assertPhotoWriteAccess(
  ctx: AuthzContext,
  photoId: string
): Promise<{
  id: string;
  schoolId: string;
  teachingAssignmentId: string;
  termId: string;
  studentId: string;
  showInReport: boolean;
  file: { id: string; bucket: string; key: string };
}> {
  const photo = await prisma.subjectDocumentationPhoto.findFirst({
    where: { id: photoId, schoolId: ctx.schoolId },
    include: {
      teachingAssignment: { select: { id: true, classGroupId: true } },
      file: { select: { id: true, bucket: true, key: true } },
    },
  });
  if (!photo) {
    throw new ActionError("Foto dokumentasi tidak ditemukan.");
  }
  const allowed =
    canWriteTeachingAssignment(ctx, photo.teachingAssignmentId) ||
    canCompileClassReport(ctx, photo.teachingAssignment.classGroupId);
  if (!allowed) {
    throw new ActionError("Anda tidak berhak mengubah foto dokumentasi ini.");
  }
  return photo;
}

function revalidatePhotoPaths(teachingAssignmentId: string): void {
  revalidatePath("/app/assessments");
  revalidatePath(`/app/teaching/${teachingAssignmentId}`);
  revalidatePath("/app/report-cards");
  revalidatePath("/portal");
}

export const updateSubjectPhotoAction = photoWriteClient
  .inputSchema(updateSubjectPhotoSchema)
  .action(async ({ parsedInput, ctx }) => {
    const photo = await assertPhotoWriteAccess(ctx, parsedInput.id);

    if (parsedInput.showInReport === true && !photo.showInReport) {
      const shownCount = await prisma.subjectDocumentationPhoto.count({
        where: {
          schoolId: ctx.schoolId,
          teachingAssignmentId: photo.teachingAssignmentId,
          termId: photo.termId,
          studentId: photo.studentId,
          showInReport: true,
        },
      });
      if (!canEnableShowInReport(shownCount, false)) {
        throw new ActionError(
          "Maksimal 3 foto per siswa per mapel yang dapat ditampilkan di rapor. Nonaktifkan salah satu foto terlebih dahulu."
        );
      }
    }

    const updated = await prisma.subjectDocumentationPhoto.update({
      where: { id: photo.id },
      data: {
        caption:
          parsedInput.caption !== undefined
            ? parsedInput.caption || null
            : undefined,
        showInReport: parsedInput.showInReport,
      },
    });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "subject_photo.update",
      entityType: "SubjectDocumentationPhoto",
      entityId: photo.id,
      after: {
        caption: updated.caption,
        showInReport: updated.showInReport,
      },
    });

    revalidatePhotoPaths(photo.teachingAssignmentId);
    return {
      id: updated.id,
      caption: updated.caption,
      showInReport: updated.showInReport,
    };
  });

export const reorderSubjectPhotoAction = photoWriteClient
  .inputSchema(reorderSubjectPhotoSchema)
  .action(async ({ parsedInput, ctx }) => {
    const photo = await assertPhotoWriteAccess(ctx, parsedInput.id);

    const siblings = await prisma.subjectDocumentationPhoto.findMany({
      where: {
        schoolId: ctx.schoolId,
        teachingAssignmentId: photo.teachingAssignmentId,
        termId: photo.termId,
        studentId: photo.studentId,
      },
      select: { id: true },
      orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    });

    const idx = siblings.findIndex((s) => s.id === photo.id);
    if (idx === -1) return { reordered: false };
    const swapIdx = parsedInput.direction === "up" ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= siblings.length) {
      return { reordered: false };
    }

    const nextIds = siblings.map((s) => s.id);
    const currentId = nextIds[idx];
    const targetId = nextIds[swapIdx];
    nextIds[idx] = targetId;
    nextIds[swapIdx] = currentId;

    await prisma.$transaction(
      nextIds.map((id, order) =>
        prisma.subjectDocumentationPhoto.update({
          where: { id },
          data: { order },
        })
      )
    );

    revalidatePhotoPaths(photo.teachingAssignmentId);
    return { reordered: true };
  });

export const deleteSubjectPhotoAction = photoWriteClient
  .inputSchema(deleteSubjectPhotoSchema)
  .action(async ({ parsedInput, ctx }) => {
    const photo = await assertPhotoWriteAccess(ctx, parsedInput.id);

    await prisma.$transaction(async (tx) => {
      await tx.subjectDocumentationPhoto.delete({ where: { id: photo.id } });
      await tx.fileObject.delete({ where: { id: photo.file.id } });
    });

    try {
      await deletePrivateFile({
        bucket: photo.file.bucket,
        key: photo.file.key,
      });
    } catch {
      // Abaikan kegagalan pembersihan berkas fisik pasca commit DB
    }

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "subject_photo.delete",
      entityType: "SubjectDocumentationPhoto",
      entityId: photo.id,
    });

    revalidatePhotoPaths(photo.teachingAssignmentId);
    return { deletedId: photo.id };
  });
