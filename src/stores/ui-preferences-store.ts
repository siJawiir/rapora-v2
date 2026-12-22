import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type ClassesViewMode = "grid" | "table";
export type AssessmentViewMode = "focused" | "matrix" | "photos";
export type TableDensity = "comfortable" | "compact";

export interface UiPreferencesState {
  classesViewMode: ClassesViewMode;
  assessmentViewMode: AssessmentViewMode;
  tableDensity: TableDensity;
  portalStudentIdByUser: Partial<Record<string, string>>;
  setClassesViewMode: (mode: ClassesViewMode) => void;
  setAssessmentViewMode: (mode: AssessmentViewMode) => void;
  setTableDensity: (density: TableDensity) => void;
  setPortalStudentId: (userId: string, studentId: string) => void;
}

/** Persisted client UI preferences (non-sensitive view toggles & active child selection). */
export const useUiPreferencesStore = create<UiPreferencesState>()(
  persist(
    (set) => ({
      classesViewMode: "grid",
      assessmentViewMode: "focused",
      tableDensity: "comfortable",
      portalStudentIdByUser: {},
      setClassesViewMode: (mode): void => {
        set({ classesViewMode: mode });
      },
      setAssessmentViewMode: (mode): void => {
        set({ assessmentViewMode: mode });
      },
      setTableDensity: (density): void => {
        set({ tableDensity: density });
      },
      setPortalStudentId: (userId, studentId): void => {
        set((state) => ({
          portalStudentIdByUser: {
            ...state.portalStudentIdByUser,
            [userId]: studentId,
          },
        }));
      },
    }),
    {
      name: "rapora-v2-ui-prefs",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        classesViewMode: state.classesViewMode,
        assessmentViewMode: state.assessmentViewMode,
        tableDensity: state.tableDensity,
        portalStudentIdByUser: state.portalStudentIdByUser,
      }),
    }
  )
);
