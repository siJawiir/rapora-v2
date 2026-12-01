"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { seedBootstrapSchoolData } from "@/features/onboarding/actions/bootstrap-seed";
import { bootstrapSchoolSchema } from "@/features/onboarding/schemas/onboarding.schemas";
import { ActionError, actionClient } from "@/server/actions/safe-action";
import { auth } from "@/server/auth/auth";
import { prisma } from "@/server/db/prisma";

export const bootstrapFirstSchoolAction = actionClient
  .inputSchema(bootstrapSchoolSchema)
  .action(async ({ parsedInput }) => {
    const existingSchools = await prisma.school.count();
    if (existingSchools > 0) {
      throw new ActionError(
        "Sistem sudah diinisialisasi. Silakan masuk atau minta undangan dari Admin Sekolah."
      );
    }

    const signUpRes = await auth.api.signUpEmail({
      body: {
        name: parsedInput.adminName,
        email: parsedInput.adminEmail,
        password: parsedInput.adminPassword,
      },
      headers: await headers(),
    });

    const createdUserId = signUpRes.user.id;
    if (!createdUserId) {
      throw new ActionError("Gagal membuat akun administrator.");
    }

    try {
      const result = await prisma.$transaction((tx) =>
        seedBootstrapSchoolData(tx, parsedInput, createdUserId)
      );
      revalidatePath("/app");
      return result;
    } catch (err) {
      await prisma.user
        .delete({ where: { id: createdUserId } })
        .catch(() => undefined);
      throw err;
    }
  });
