import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { PortalToaster } from "@/components/shared/portal-toaster";
import { buildThemeInitScript } from "@/lib/theme";
import { ProgressProvider } from "@/providers/progress-provider";
import { QueryProvider } from "@/providers/query-provider";
import { ThemeProvider } from "@/providers/theme-provider";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Rapora v2 — Sistem Informasi Akademik & Rapor Universal",
    template: "%s | Rapora v2",
  },
  description:
    "Platform raport digital universal berstandar pendidikan Indonesia untuk PAUD, TK/RA, SD/MI, SMP/MTs, SMA/MA, dan SMK/MAK dengan AI terintegrasi.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0f172a" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>): React.JSX.Element {
  return (
    <html
      lang="id"
      className={plusJakarta.variable}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{ __html: buildThemeInitScript() }}
        />
      </head>
      <body className="min-h-dvh bg-background font-sans text-sm text-foreground antialiased selection:bg-primary/20 selection:text-primary">
        <ThemeProvider>
          <NuqsAdapter>
            <QueryProvider>
              <ProgressProvider>
                {children}
                <PortalToaster />
              </ProgressProvider>
            </QueryProvider>
          </NuqsAdapter>
        </ThemeProvider>
      </body>
    </html>
  );
}
