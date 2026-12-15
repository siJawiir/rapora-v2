"use server";

import { revalidatePath } from "next/cache";
import { executeRolloverSchema } from "@/features/graduation/schemas/graduation.schemas";
import { executeAcademicYearRollover } from "@/features/graduation/services/rollover.service";
import { createAnyPermissionAction } from "@/server/actions/safe-action";
import { PERMISSIONS } from "@/server/authz/permissions";

export const executeRolloverAction = createAnyPermissionAction([
  PERMISSIONS.PROMOTION_FINALIZE,
  PERMISSIONS.SCHOOL_MANAGE,
])
  .inputSchema(executeRolloverSchema)
  .action(async ({ parsedInput, ctx }) => {
    const result = await executeAcademicYearRollover({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      input: parsedInput,
    });

    revalidatePath("/app/graduation");
    revalidatePath("/app/classes");
    revalidatePath("/app/settings/academic-years");
    return result;
  });
