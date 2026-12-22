import "server-only";
import { revalidateTag } from "next/cache";

/** Centralized Next.js cache tags scoped per tenant school for surgical invalidation. */
export const cacheTags = {
  schoolsCount: (): string => "app:schools-count",
  school: (schoolId: string): string => `school:${schoolId}`,
  periods: (schoolId: string): string => `school:${schoolId}:periods`,
  curriculum: (schoolId: string): string => `school:${schoolId}:curriculum`,
  dashboard: (schoolId: string, termId?: string | null): string =>
    termId
      ? `school:${schoolId}:dashboard:${termId}`
      : `school:${schoolId}:dashboard`,
  students: (schoolId: string): string => `school:${schoolId}:students`,
  admissions: (schoolId: string): string => `school:${schoolId}:admissions`,
  analytics: (schoolId: string, termId?: string | null): string =>
    termId
      ? `school:${schoolId}:analytics:${termId}`
      : `school:${schoolId}:analytics`,
} as const;

/** Invalidates one or more cache tags cleanly without busting unrelated layouts. */
export function revalidateTags(tags: readonly string[]): void {
  for (const tag of tags) {
    revalidateTag(tag, "max");
  }
}
