"use client";

import { NuqsAdapter } from "nuqs/adapters/next/app";
import { PortalToaster } from "@/components/shared/portal-toaster";
import { ProgressProvider } from "@/providers/progress-provider";
import { QueryProvider } from "@/providers/query-provider";
import { ThemeProvider } from "@/providers/theme-provider";

export function AppProviders({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  return (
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
  );
}
