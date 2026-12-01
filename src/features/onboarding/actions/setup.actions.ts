"use server";

import { revalidatePath } from "next/cache";
import { applyPresetSchema } from "@/config/education-levels";
import { createPermissionAction } from "@/server/actions/safe-action";
import { PERMISSIONS } from "@/server/authz/permissions";
import { applySchoolPresetService } from "@/server/services/school-preset.service";

export const applySchoolPresetAction = createPermissionAction(
  PERMISSIONS.SCHOOL_MANAGE
)
  .inputSchema(applyPresetSchema)
  .action(async ({ parsedInput, ctx }) => {
    await applySchoolPresetService({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      level: parsedInput.level,
      curriculumType: parsedInput.curriculumType,
    });

    revalidatePath("/app", "layout");
    return { applied: true };
  });
