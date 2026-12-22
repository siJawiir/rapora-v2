import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { buildThemeInitScript } from "@/lib/theme";
import { AppProviders } from "@/providers/app-providers";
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
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
