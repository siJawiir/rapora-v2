import { redirect } from "next/navigation";
import { getServerAuthContext } from "@/server/auth/session";
import { prisma } from "@/server/db/prisma";
import { LoginForm } from "./login-form";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const ctx = await getServerAuthContext().catch(() => null);
  if (ctx) {
    const isPortalOnly =
      ctx.roleKeys.length > 0 &&
      ctx.roleKeys.every((k) => k === "GUARDIAN" || k === "STUDENT");
    redirect(isPortalOnly ? "/portal" : "/app");
  }

  const schoolCount = await prisma.school.count().catch(() => 1);
  return <LoginForm needsBootstrap={schoolCount === 0} />;
}
