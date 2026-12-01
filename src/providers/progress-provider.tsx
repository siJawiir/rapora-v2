"use client";

import { ProgressProvider as BProgressProvider } from "@bprogress/next/app";
import type { ReactNode } from "react";

interface ProgressProviderProps {
  children: ReactNode;
}

export function ProgressProvider({
  children,
}: ProgressProviderProps): React.JSX.Element {
  return (
    <BProgressProvider
      height="3px"
      color="var(--primary)"
      options={{ showSpinner: false }}
      shallowRouting
    >
      {children}
    </BProgressProvider>
  );
}
