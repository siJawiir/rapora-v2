"use server";

import { revalidatePath } from "next/cache";
import {
  runAiConsistencySchema,
  updateApplicationStatusSchema,
  verifyDocumentSchema,
} from "@/features/admissions/schemas/admission.schemas";
import { runAiConsistencyCheck } from "@/features/admissions/services/ai-consistency.service";
import { ActionError, createAnyPermissionAction } from "@/server/actions/safe-action";
import { PERMISSIONS } from "@/server/authz/permissions";
import { prisma, recordAuditLog } from "@/server/db/prisma";

const verifyAction = createAnyPermissionAction([
  PERMISSIONS.ADMISSION_VERIFY,
  PERMISSIONS.ADMISSION_MANAGE,
]);

export const verifyAdmissionDocumentAction = verifyAction
  .inputSchema(verifyDocumentSchema)
  .action(async ({ parsedInput, ctx }) => {
    const doc = await prisma.admissionDocument.findFirst({
      where: {
        id: parsedInput.documentId,
        application: { schoolId: ctx.schoolId },
      },
      include: { application: { select: { id: true, status: true } } },
    });

    if (!doc) {
      throw new ActionError("Berkas pendaftar tidak ditemukan.");
    }

    await prisma.admissionDocument.update({
      where: { id: doc.id },
      data: {
        status: parsedInput.status,
        note: parsedInput.note ?? null,
      },
    });

    if (doc.application.status === "SUBMITTED") {
      await prisma.admissionApplication.update({
        where: { id: doc.application.id },
        data: { status: "VERIFYING", verifiedById: ctx.userId },
      });
    }

    revalidatePath("/app/admissions");
    return { id: doc.id, status: parsedInput.status };
  });

export const updateApplicationStatusAction = verifyAction
  .inputSchema(updateApplicationStatusSchema)
  .action(async ({ parsedInput, ctx }) => {
    const app = await prisma.admissionApplication.findFirst({
      where: { id: parsedInput.applicationId, schoolId: ctx.schoolId },
      select: { id: true, status: true },
    });
    if (!app) {
      throw new ActionError("Data pendaftar tidak ditemukan.");
    }

    if (
      (parsedInput.status === "REVISION_NEEDED" || parsedInput.status === "REJECTED") &&
      (!parsedInput.decisionNote || parsedInput.decisionNote.trim().length < 3)
    ) {
      throw new ActionError("Tuliskan alasan/catatan minimal 3 karakter untuk status ini.");
    }

    await prisma.$transaction(async (tx) => {
      await tx.admissionApplication.update({
        where: { id: app.id },
        data: {
          status: parsedInput.status,
          verifiedById: ctx.userId,
          decisionNote: parsedInput.decisionNote ?? null,
        },
      });

      await tx.admissionStatusLog.create({
        data: {
          applicationId: app.id,
          fromStatus: app.status,
          toStatus: parsedInput.status,
          actorId: ctx.userId,
          note: parsedInput.decisionNote ?? null,
        },
      });
    });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "UPDATE_ADMISSION_APPLICATION_STATUS",
      entityType: "AdmissionApplication",
      entityId: app.id,
      before: { status: app.status },
      after: { status: parsedInput.status, note: parsedInput.decisionNote },
    });

    revalidatePath("/app/admissions");
    return { status: parsedInput.status };
  });

export const runAiConsistencyAction = verifyAction
  .inputSchema(runAiConsistencySchema)
  .action(async ({ parsedInput, ctx }) => {
    return runAiConsistencyCheck({
      schoolId: ctx.schoolId,
      userId: ctx.userId,
      applicationId: parsedInput.applicationId,
    });
  });
