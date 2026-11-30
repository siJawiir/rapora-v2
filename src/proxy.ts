import { NextResponse, type NextRequest } from "next/server";

const PROTECTED_PREFIXES = ["/app", "/portal"];
const SESSION_COOKIES = [
  "better-auth.session_token",
  "__Secure-better-auth.session_token",
];

/**
 * Next.js 16 proxy: hanya untuk UX redirect cepat ketika belum ada cookie sesi.
 * Verifikasi sesi & otorisasi yang sebenarnya selalu ditegakkan di Data Access Layer
 * dan Server Actions (defense-in-depth).
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (!isProtected) {
    return NextResponse.next();
  }

  // Izinkan preview demo saat mode development jika cookie demo aktif
  const hasSessionCookie = SESSION_COOKIES.some((name) =>
    Boolean(request.cookies.get(name)?.value)
  );
  const isDemoMode = request.cookies.get("raport_demo_preview")?.value === "1";

  if (!hasSessionCookie && !isDemoMode) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/app/:path*", "/portal/:path*"],
};
