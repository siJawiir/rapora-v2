"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { ActiveSchoolInfo } from "@/types/school.types";

const SchoolContext = createContext<ActiveSchoolInfo | null>(null);

interface SchoolProviderProps {
  value: ActiveSchoolInfo;
  children: ReactNode;
}

export function SchoolProvider({
  value,
  children,
}: SchoolProviderProps): React.JSX.Element {
  return (
    <SchoolContext.Provider value={value}>{children}</SchoolContext.Provider>
  );
}

export function useSchoolContext(): ActiveSchoolInfo {
  const ctx = useContext(SchoolContext);
  if (!ctx) {
    throw new Error("useSchoolContext harus digunakan di dalam SchoolProvider.");
  }
  return ctx;
}
