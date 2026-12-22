"use server";

import { revalidatePath } from "next/cache";
import {
  askAnalyticsAssistantSchema,
  scanEwsSchema,
  updateInsightStatusSchema,
} from "@/features/analytics/schemas/analytics.schemas";
import { askAnalyticsAssistant } from "@/features/analytics/services/analytics-assistant.service";
import { scanAndPersistEwsInsights } from "@/features/analytics/services/ews-scan.service";
import {
  ActionError,
  createAnyPermissionAction,
} from "@/server/actions/safe-action";
import { hasPermission, PERMISSIONS } from "@/server/authz/permissions";
import { prisma } from "@/server/db/prisma";

const analyticsAction = createAnyPermissionAction([
  PERMISSIONS.ANALYTICS_SCHOOL,
  PERMISSIONS.ANALYTICS_OWN,
]);

function resolveAllowedClassIds(ctx: {
  permissions: readonly string[];
  homeroomClassGroupIds?: readonly string[];
}): readonly string[] | null {
  if (hasPermission(ctx, PERMISSIONS.ANALYTICS_SCHOOL)) {
    return null;
  }
  return ctx.homeroomClassGroupIds ?? [];
}

export const scanEwsInsightsAction = analyticsAction
  .inputSchema(scanEwsSchema)
  .action(async ({ parsedInput, ctx }) => {
    const allowedClassIds = resolveAllowedClassIds(ctx);
    const result = await scanAndPersistEwsInsights({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      allowedClassGroupIds: allowedClassIds,
      targetClassGroupId:
        parsedInput.classGroupId && parsedInput.classGroupId !== "ALL"
          ? parsedInput.classGroupId
          : undefined,
    });

    revalidatePath("/app/analytics");
    return result;
  });

export const updateInsightStatusAction = analyticsAction
  .inputSchema(updateInsightStatusSchema)
  .action(async ({ parsedInput, ctx }) => {
    const existing = await prisma.aiInsight.findFirst({
      where: { id: parsedInput.insightId, schoolId: ctx.schoolId },
      select: { id: true, classGroupId: true },
    });
    if (!existing) {
      throw new ActionError("Catatan Early Warning tidak ditemukan.");
    }

    const allowedClassIds = resolveAllowedClassIds(ctx);
    if (
      allowedClassIds !== null &&
      existing.classGroupId &&
      !allowedClassIds.includes(existing.classGroupId)
    ) {
      throw new ActionError("Anda tidak berhak mengubah catatan rombel lain.");
    }

    await prisma.aiInsight.update({
      where: { id: existing.id },
      data: { status: parsedInput.status },
    });

    revalidatePath("/app/analytics");
    return { status: parsedInput.status };
  });

export const askAnalyticsAssistantAction = analyticsAction
  .inputSchema(askAnalyticsAssistantSchema)
  .action(async ({ parsedInput, ctx }) => {
    const allowedClassIds = resolveAllowedClassIds(ctx);
    return askAnalyticsAssistant({
      schoolId: ctx.schoolId,
      userId: ctx.userId,
      question: parsedInput.question,
      classGroupId: parsedInput.classGroupId,
      allowedClassGroupIds: allowedClassIds,
    });
  });
