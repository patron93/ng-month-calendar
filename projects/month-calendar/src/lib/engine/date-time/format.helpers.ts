import {
  DAYS_PER_WEEK,
  HOURS_PER_DAY,
  MINUTE_FORMAT,
  MINUTES_PER_HOUR,
  NOON_HOUR,
  REFERENCE_SUNDAY_DAY,
  REFERENCE_YEAR,
} from './date-time.constants';
import { DateKey, DayOfWeek, WeekdayName } from './date-time.models';
import { utcMs, splitDateKey } from './dates.helpers';

/** "December 2026" for the given month, formatted in `timeZone` (UTC when omitted). */
export function formatMonthTitle(
  year: number,
  month: number,
  locale: string,
  timeZone?: string,
): string {
  // Noon UTC on the 1st stays on the 1st in every zone (UTC-12 … UTC+14).
  const anchor = new Date(utcMs(year, month, 1, NOON_HOUR));
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'long',
    timeZone: timeZone ?? 'UTC',
  }).format(anchor);
}

/** Seven weekday names in display order, starting at `firstDayOfWeek`. */
export function weekdayNames(locale: string, firstDayOfWeek: DayOfWeek): WeekdayName[] {
  const narrow = new Intl.DateTimeFormat(locale, { weekday: 'narrow', timeZone: 'UTC' });
  const short = new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' });
  const long = new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' });

  return Array.from({ length: DAYS_PER_WEEK }, (_, index) => {
    const weekday = ((firstDayOfWeek + index) % DAYS_PER_WEEK) as DayOfWeek;
    const anchor = new Date(utcMs(REFERENCE_YEAR, 1, REFERENCE_SUNDAY_DAY + weekday, NOON_HOUR));
    return {
      dayOfWeek: weekday,
      narrow: narrow.format(anchor),
      short: short.format(anchor),
      long: long.format(anchor),
    };
  });
}

/** Local time of day from minutes since midnight, e.g. "09:30" (pl) or "9:30 AM" (en-US). */
export function formatTimeLabel(minutes: number, locale: string): string {
  const hours = Math.floor(minutes / MINUTES_PER_HOUR) % HOURS_PER_DAY;
  const remainder = minutes % MINUTES_PER_HOUR;
  const anchor = new Date(utcMs(REFERENCE_YEAR, 1, 1, hours, remainder));
  return new Intl.DateTimeFormat(locale, {
    hour: 'numeric',
    minute: MINUTE_FORMAT,
    timeZone: 'UTC',
  }).format(anchor);
}

/** Long calendar date, e.g. "December 10, 2026" (en-US). */
export function formatDayLabelDate(date: DateKey, locale: string): string {
  const { year, month, day } = splitDateKey(date);
  const anchor = new Date(utcMs(year, month, day, NOON_HOUR));
  return new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(anchor);
}
