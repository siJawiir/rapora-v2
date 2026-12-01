"use server";

import { revalidatePath } from "next/cache";
import {
  isMadrasahLevel,
  updateSchoolProfileSchema,
} from "@/config/education-levels";
import { emptyToNull } from "@/lib/utils";
import { createPermissionAction } from "@/server/actions/safe-action";
import { PERMISSIONS } from "@/server/authz/permissions";
import { prisma, recordAuditLog } from "@/server/db/prisma";

export const updateSchoolProfileAction = createPermissionAction(
  PERMISSIONS.SCHOOL_MANAGE
)
  .inputSchema(updateSchoolProfileSchema)
  .action(async ({ parsedInput, ctx }) => {
    const existing = await prisma.school.findUniqueOrThrow({
      where: { id: ctx.schoolId },
    });

    const currentSettings =
      existing.settings && typeof existing.settings === "object"
        ? (existing.settings as Record<string, unknown>)
        : {};

    const updated = await prisma.school.update({
      where: { id: ctx.schoolId },
      data: {
        name: parsedInput.name,
        level: parsedInput.level,
        isMadrasah: isMadrasahLevel(parsedInput.level),
        ownership: parsedInput.ownership,
        governingBody: emptyToNull(parsedInput.governingBody),
        npsn: emptyToNull(parsedInput.npsn),
        nss: emptyToNull(parsedInput.nss),
        accreditation: emptyToNull(parsedInput.accreditation),
        address: parsedInput.address,
        village: emptyToNull(parsedInput.village),
        district: emptyToNull(parsedInput.district),
        city: emptyToNull(parsedInput.city),
        province: emptyToNull(parsedInput.province),
        postalCode: emptyToNull(parsedInput.postalCode),
        phone: emptyToNull(parsedInput.phone),
        email: emptyToNull(parsedInput.email),
        website: emptyToNull(parsedInput.website),
        principalStaffId: emptyToNull(parsedInput.principalStaffId),
        settings: {
          ...currentSettings,
          aiTone: parsedInput.aiTone,
        },
      },
    });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "school.update",
      entityType: "School",
      entityId: ctx.schoolId,
      after: {
        name: updated.name,
        level: updated.level,
        aiTone: parsedInput.aiTone,
      },
    });

    revalidatePath("/app", "layout");
    return { id: updated.id };
  });
