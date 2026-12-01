"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { z } from "zod";
import { ActionError, authedActionClient } from "@/server/actions/safe-action";
import { ACTIVE_TERM_COOKIE } from "@/server/context/active-period";
import { prisma } from "@/server/db/prisma";

const setActiveTermSchema = z.object({
  termId: z.uuid("ID semester tidak valid."),
});

export const setActiveTermAction = authedActionClient
  .inputSchema(setActiveTermSchema)
  .action(async ({ parsedInput, ctx }) => {
    const term = await prisma.term.findFirst({
      where: {
        id: parsedInput.termId,
        schoolId: ctx.schoolId,
      },
      select: { id: true, name: true },
    });

    if (!term) {
      throw new ActionError(
        "Periode semester tidak ditemukan pada sekolah ini."
      );
    }

    const cookieStore = await cookies();
    cookieStore.set(ACTIVE_TERM_COOKIE, term.id, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });

    revalidatePath("/app", "layout");
    return { termId: term.id };
  });
