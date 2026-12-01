"use client";

import { Toaster } from "sonner";
import { useTheme } from "@/providers/theme-provider";

export function PortalToaster(): React.JSX.Element {
  const { resolvedTheme } = useTheme();

  return (
    <Toaster
      theme={resolvedTheme}
      position="top-right"
      richColors
      closeButton
    />
  );
}
