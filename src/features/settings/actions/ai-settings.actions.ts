"use server";

import { revalidatePath } from "next/cache";
import { aiSettingsFormSchema } from "@/features/settings/schemas/ai-settings.schemas";
import type { Prisma } from "@/generated/prisma/client";
import { createAnyPermissionAction } from "@/server/actions/safe-action";
import { PERMISSIONS } from "@/server/authz/permissions";
import { prisma, recordAuditLog } from "@/server/db/prisma";

const manageAiAction = createAnyPermissionAction([
  PERMISSIONS.AI_MANAGE,
  PERMISSIONS.SETTINGS_MANAGE,
  PERMISSIONS.SCHOOL_MANAGE,
]);

export const updateAiSettingsAction = manageAiAction
  .inputSchema(aiSettingsFormSchema)
  .action(async ({ parsedInput, ctx }) => {
    const school = await prisma.school.findUniqueOrThrow({
      where: { id: ctx.schoolId },
      select: { settings: true },
    });

    const currentSettings =
      typeof school.settings === "object" && school.settings !== null
        ? (school.settings as Record<string, unknown>)
        : {};

    const nextSettings = {
      ...currentSettings,
      aiTone: parsedInput.aiTone,
      aiMonthlyQuota: parsedInput.aiMonthlyQuota,
      aiEnabled: parsedInput.aiEnabled,
    } as Prisma.InputJsonValue;

    await prisma.school.update({
      where: { id: ctx.schoolId },
      data: { settings: nextSettings },
    });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "UPDATE_AI_SETTINGS",
      entityType: "School",
      entityId: ctx.schoolId,
      after: parsedInput,
    });

    revalidatePath("/app/settings/ai");
    revalidatePath("/app/analytics");
    return { saved: true };
  });
