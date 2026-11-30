import { createSafeActionClient } from "next-safe-action";
import { getServerAuthContext } from "@/server/auth/session";
import { hasPermission, type Permission } from "@/server/authz/permissions";

export class ActionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ActionError";
  }
}

export const actionClient = createSafeActionClient({
  handleServerError(error) {
    if (error instanceof ActionError) {
      return error.message;
    }
    console.error("[ServerAction Error]", error);
    return "Terjadi kesalahan pada server. Silakan coba lagi.";
  },
});

export const authedActionClient = actionClient.use(async ({ next }) => {
  const ctx = await getServerAuthContext();
  if (!ctx) {
    throw new ActionError("Sesi tidak ditemukan. Silakan masuk terlebih dahulu.");
  }
  return next({ ctx });
});

export function createPermissionAction(required: Permission) {
  return authedActionClient.use(async ({ ctx, next }) => {
    if (!hasPermission(ctx, required)) {
      throw new ActionError("Anda tidak memiliki hak akses untuk tindakan ini.");
    }
    return next({ ctx });
  });
}
