import { DateKey, DayOfWeek, splitDateKey, utcMs } from './dates';

export interface WeekdayName {
  dayOfWeek: DayOfWeek;
  narrow: string;
  short: string;
  long: string;
}

/** Reference Sunday 2024-01-07 + dow; UTC so formatting never shifts the weekday. */
const REFERENCE_SUNDAY_DAY = 7;

/** "December 2026" for the given month, formatted in `timeZone` (UTC when omitted). */
export function formatMonthTitle(year: number, month: number, locale: string, timeZone?: string): string {
  // Noon UTC on the 1st stays on the 1st in every zone (UTC-12 … UTC+14).
  const anchor = new Date(utcMs(year, month, 1, 12));
  return new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'long', timeZone: timeZone ?? 'UTC' }).format(anchor);
}

/** Seven weekday names in display order, starting at `firstDayOfWeek`. */
export function weekdayNames(locale: string, firstDayOfWeek: DayOfWeek): WeekdayName[] {
  const narrow = new Intl.DateTimeFormat(locale, { weekday: 'narrow', timeZone: 'UTC' });
  const short = new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' });
  const long = new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' });

  return Array.from({ length: 7 }, (_, index) => {
    const dow = ((firstDayOfWeek + index) % 7) as DayOfWeek;
    const anchor = new Date(utcMs(2024, 1, REFERENCE_SUNDAY_DAY + dow, 12));
    return {
      dayOfWeek: dow,
      narrow: narrow.format(anchor),
      short: short.format(anchor),
      long: long.format(anchor),
    };
  });
}

/** Local time of day from minutes since midnight, e.g. "09:30" (pl) or "9:30 AM" (en-US). */
export function formatTimeLabel(minutes: number, locale: string): string {
  const hours = Math.floor(minutes / 60) % 24;
  const mins = minutes % 60;
  const anchor = new Date(utcMs(2024, 1, 1, hours, mins));
  return new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' }).format(anchor);
}

/** Long calendar date, e.g. "December 10, 2026" (en-US). */
export function formatDayLabelDate(date: DateKey, locale: string): string {
  const { year, month, day } = splitDateKey(date);
  const anchor = new Date(utcMs(year, month, day, 12));
  return new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(anchor);
}
