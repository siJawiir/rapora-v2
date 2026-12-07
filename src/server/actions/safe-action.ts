import { createSafeActionClient } from "next-safe-action";
import { logServerError } from "@/lib/logger";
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
    logServerError("ServerAction", error);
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

export function createPermissionAction(
  required: Permission
): typeof authedActionClient {
  return authedActionClient.use(async ({ ctx, next }) => {
    if (!hasPermission(ctx, required)) {
      throw new ActionError("Anda tidak memiliki hak akses untuk tindakan ini.");
    }
    return next({ ctx });
  });
}

export function createAnyPermissionAction(
  requiredAny: readonly Permission[]
): typeof authedActionClient {
  return authedActionClient.use(async ({ ctx, next }) => {
    const allowed = requiredAny.some((perm) => hasPermission(ctx, perm));
    if (!allowed) {
      throw new ActionError("Anda tidak memiliki hak akses untuk tindakan ini.");
    }
    return next({ ctx });
  });
}
