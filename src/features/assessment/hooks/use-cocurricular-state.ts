"use client";

import { useMemo, useState } from "react";
import {
  deleteCocurricularActivityAction,
  saveCocurricularAssessmentsAction,
} from "@/features/assessment/actions/cocurricular.actions";
import type {
  CocurricularPageData,
  ProfileDimensionOption,
} from "@/features/assessment/types/assessment.types";
import { useAppAction } from "@/hooks/use-app-action";

export type RatingDraft = Partial<Record<string, Partial<Record<string, string>>>>;

function buildInitialRatings(data: CocurricularPageData): RatingDraft {
  const map: RatingDraft = {};
  for (const st of data.students) {
    map[st.studentId] = { ...st.ratingsByDimension };
  }
  return map;
}

function getDirtyRatingEntries(
  data: CocurricularPageData,
  dims: readonly ProfileDimensionOption[],
  draft: RatingDraft
): { studentId: string; dimensionCode: string; rating: string }[] {
  const entries: { studentId: string; dimensionCode: string; rating: string }[] = [];
  for (const st of data.students) {
    for (const dim of dims) {
      const prev = st.ratingsByDimension[dim.code] ?? "";
      const next = draft[st.studentId]?.[dim.code] ?? "";
      if (prev !== next) {
        entries.push({ studentId: st.studentId, dimensionCode: dim.code, rating: next });
      }
    }
  }
  return entries;
}

export interface UseCocurricularStateReturn {
  draft: RatingDraft;
  activeDims: ProfileDimensionOption[];
  dirtyCount: number;
  isSaving: boolean;
  isDeleting: boolean;
  deleteOpen: boolean;
  setDeleteOpen: (open: boolean) => void;
  handleRate: (studentId: string, dimensionCode: string, rating: string) => void;
  handleSave: () => void;
  handleReset: () => void;
  handleConfirmDelete: () => void;
}

export function useCocurricularState(
  data: CocurricularPageData
): UseCocurricularStateReturn {
  const [draft, setDraft] = useState<RatingDraft>(() => buildInitialRatings(data));
  const [deleteOpen, setDeleteOpen] = useState(false);

  const activeDims = useMemo(() => {
    if (!data.activeActivity) return [];
    const allowed = new Set(data.activeActivity.dimensionCodes);
    return data.dimensions.filter((d) => allowed.has(d.code));
  }, [data.activeActivity, data.dimensions]);

  const dirtyEntries = useMemo(
    () => (data.activeActivity ? getDirtyRatingEntries(data, activeDims, draft) : []),
    [data, activeDims, draft]
  );

  const saveRatings = useAppAction({
    action: saveCocurricularAssessmentsAction,
    refreshRouter: true,
    successMessage: "Penilaian kokurikuler berhasil disimpan.",
  });

  const deleteActivity = useAppAction({
    action: deleteCocurricularActivityAction,
    refreshRouter: true,
    successMessage: "Kegiatan kokurikuler dihapus.",
    onSuccess: () => {
      setDeleteOpen(false);
    },
  });

  return {
    draft,
    activeDims,
    dirtyCount: dirtyEntries.length,
    isSaving: saveRatings.isPending,
    isDeleting: deleteActivity.isPending,
    deleteOpen,
    setDeleteOpen,
    handleRate: (studentId, dimensionCode, rating): void => {
      setDraft((prev) => ({
        ...prev,
        [studentId]: { ...(prev[studentId] ?? {}), [dimensionCode]: rating },
      }));
    },
    handleSave: (): void => {
      if (!data.activeActivity || dirtyEntries.length === 0) return;
      saveRatings.mutate({ activityId: data.activeActivity.id, entries: dirtyEntries });
    },
    handleReset: (): void => {
      setDraft(buildInitialRatings(data));
    },
    handleConfirmDelete: (): void => {
      if (!data.activeActivity) return;
      deleteActivity.mutate({ id: data.activeActivity.id });
    },
  };
}
