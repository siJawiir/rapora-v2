import { redirect } from "next/navigation";
import { hasAnyPermission } from "@/config/navigation";
import {
  getServerAuthContext,
  type ServerAuthContext,
} from "@/server/auth/session";
import { type Permission } from "@/server/authz/permissions";

/**
 * Menegakkan autentikasi dan izin halaman pada Server Components area `/app/**`.
 * Mengarahkan ke `/login` bila belum login, `/portal` bila khusus Ortu/Siswa,
 * dan `/app?denied=1` bila tidak memiliki salah satu izin yang dibutuhkan.
 */
export async function requirePagePermission(
  requiredAny?: readonly Permission[]
): Promise<ServerAuthContext> {
  const ctx = await getServerAuthContext();
  if (!ctx) {
    redirect("/login");
  }

  const isPortalOnly =
    ctx.roleKeys.length > 0 &&
    ctx.roleKeys.every((key) => key === "GUARDIAN" || key === "STUDENT");
  if (isPortalOnly) {
    redirect("/portal");
  }

  if (
    requiredAny &&
    requiredAny.length > 0 &&
    !hasAnyPermission(ctx.permissions, requiredAny)
  ) {
    redirect("/app?denied=1");
  }

  return ctx;
}
