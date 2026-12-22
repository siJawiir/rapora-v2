import { TZDate } from "@date-fns/tz";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";

export const DEFAULT_SCHOOL_TIMEZONE = "Asia/Jakarta";

/**
 * Returns today's calendar date key (`YYYY-MM-DD`) in the school's timezone
 * (defaults to `Asia/Jakarta`), avoiding 00:00–07:00 WIB drift on UTC servers.
 */
export function getTodayDateKeyInTz(
  timezone = DEFAULT_SCHOOL_TIMEZONE,
  now: Date = new Date()
): string {
  const tzDate = new TZDate(now.getTime(), timezone);
  return format(tzDate, "yyyy-MM-dd");
}

/** Parses a `YYYY-MM-DD` date key safely into a UTC midnight `Date` for `@db.Date` columns. */
export function parseDateKeyToUtc(dateKey: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey.trim());
  if (!match) {
    throw new Error(`Format tanggal tidak valid: "${dateKey}". Gunakan YYYY-MM-DD.`);
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  return new Date(Date.UTC(year, month - 1, day));
}

/** Formats a date in Indonesian locale inside the school's timezone. */
export function formatDateInTz(
  date: Date | string,
  pattern = "dd MMMM yyyy",
  timezone = DEFAULT_SCHOOL_TIMEZONE
): string {
  const parsed = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(parsed.getTime())) return "-";
  const tzDate = new TZDate(parsed.getTime(), timezone);
  return format(tzDate, pattern, { locale: idLocale });
}
