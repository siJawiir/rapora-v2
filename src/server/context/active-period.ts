import "server-only";
import { unstable_cache } from "next/cache";
import { cookies } from "next/headers";
import { cache } from "react";
import { cacheTags } from "@/server/cache/tags";
import { prisma } from "@/server/db/prisma";

export const ACTIVE_TERM_COOKIE = "raport_active_term_id";

export interface PeriodSelectOption {
  id: string;
  academicYearId: string;
  label: string;
  curriculumType: "KURIKULUM_NASIONAL" | "KURIKULUM_2013" | "CUSTOM";
  isActive: boolean;
}

export interface ActivePeriodContext {
  periods: PeriodSelectOption[];
  activeTerm: {
    id: string;
    name: string;
    type: "GANJIL" | "GENAP";
    status: string;
    academicYearId: string;
  } | null;
  activeAcademicYear: {
    id: string;
    name: string;
    curriculumType: "KURIKULUM_NASIONAL" | "KURIKULUM_2013" | "CUSTOM";
    status: string;
  } | null;
}

interface CachedTermRow {
  id: string;
  name: string;
  type: "GANJIL" | "GENAP";
  status: string;
  academicYearId: string;
  academicYear: {
    id: string;
    name: string;
    curriculumType: "KURIKULUM_NASIONAL" | "KURIKULUM_2013" | "CUSTOM";
    status: string;
    startYear: number;
  };
}

async function fetchSchoolTermsCached(schoolId: string): Promise<CachedTermRow[]> {
  return unstable_cache(
    async (): Promise<CachedTermRow[]> =>
      prisma.term.findMany({
        where: { schoolId },
        select: {
          id: true,
          name: true,
          type: true,
          status: true,
          academicYearId: true,
          academicYear: {
            select: {
              id: true,
              name: true,
              curriculumType: true,
              status: true,
              startYear: true,
            },
          },
        },
        orderBy: [
          { academicYear: { startYear: "desc" } },
          { type: "asc" },
        ],
      }),
    ["school-terms", schoolId],
    { tags: [cacheTags.periods(schoolId)], revalidate: 120 }
  )();
}

/**
 * Mengambil konteks tahun ajaran dan semester aktif milik sekolah.
 * Di-memoize per request (`React.cache`) dan di-cache lintas request (`unstable_cache`).
 */
export const getActivePeriodContext = cache(
  async (schoolId: string): Promise<ActivePeriodContext> => {
    const cookieStore = await cookies();
    const preferredTermId = cookieStore.get(ACTIVE_TERM_COOKIE)?.value;
    const terms = await fetchSchoolTermsCached(schoolId);

    if (terms.length === 0) {
      return {
        periods: [],
        activeTerm: null,
        activeAcademicYear: null,
      };
    }

    const chosen =
      (preferredTermId
        ? terms.find((t) => t.id === preferredTermId)
        : undefined) ??
      terms.find((t) => t.status === "ACTIVE") ??
      terms.find((t) => t.academicYear.status === "ACTIVE") ??
      terms[0];

    const periods: PeriodSelectOption[] = terms.map((t) => ({
      id: t.id,
      academicYearId: t.academicYearId,
      label: `${t.academicYear.name} · ${t.type === "GANJIL" ? "Ganjil" : "Genap"}${
        t.status === "CLOSED" ? " (Arsip)" : ""
      }`,
      curriculumType: t.academicYear.curriculumType,
      isActive: t.id === chosen.id,
    }));

    return {
      periods,
      activeTerm: {
        id: chosen.id,
        name: chosen.name,
        type: chosen.type,
        status: chosen.status,
        academicYearId: chosen.academicYearId,
      },
      activeAcademicYear: {
        id: chosen.academicYear.id,
        name: chosen.academicYear.name,
        curriculumType: chosen.academicYear.curriculumType,
        status: chosen.academicYear.status,
      },
    };
  }
);
