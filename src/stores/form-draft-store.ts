import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export interface StoredDraft<T = unknown> {
  data: T;
  step?: number;
  updatedAt: number;
}

export interface FormDraftState {
  spmbDrafts: Partial<Record<string, StoredDraft>>;
  assessmentDrafts: Partial<Record<string, StoredDraft>>;
  attendanceDrafts: Partial<Record<string, StoredDraft>>;
  reportCardDrafts: Partial<Record<string, StoredDraft>>;
  saveDraft: (
    bucket: "spmbDrafts" | "assessmentDrafts" | "attendanceDrafts" | "reportCardDrafts",
    key: string,
    data: unknown,
    step?: number
  ) => void;
  clearDraft: (
    bucket: "spmbDrafts" | "assessmentDrafts" | "attendanceDrafts" | "reportCardDrafts",
    key: string
  ) => void;
  clearAllDrafts: () => void;
}

/**
 * Persisted draft store reserved strictly for heavy / multi-step forms
 * (SPMB wizard, gradebooks, daily attendance, and report card narrative editors).
 */
export const useFormDraftStore = create<FormDraftState>()(
  persist(
    (set) => ({
      spmbDrafts: {},
      assessmentDrafts: {},
      attendanceDrafts: {},
      reportCardDrafts: {},
      saveDraft: (bucket, key, data, step): void => {
        set((state) => ({
          [bucket]: {
            ...state[bucket],
            [key]: { data, step, updatedAt: Date.now() },
          },
        }));
      },
      clearDraft: (bucket, key): void => {
        set((state) => {
          const next = Object.fromEntries(
            Object.entries(state[bucket]).filter(([entryKey]) => entryKey !== key)
          );
          return { [bucket]: next };
        });
      },
      clearAllDrafts: (): void => {
        set({
          spmbDrafts: {},
          assessmentDrafts: {},
          attendanceDrafts: {},
          reportCardDrafts: {},
        });
      },
    }),
    {
      name: "rapora-v2-form-drafts",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        spmbDrafts: state.spmbDrafts,
        assessmentDrafts: state.assessmentDrafts,
        attendanceDrafts: state.attendanceDrafts,
        reportCardDrafts: state.reportCardDrafts,
      }),
    }
  )
);
