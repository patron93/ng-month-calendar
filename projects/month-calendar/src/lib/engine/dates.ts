/**
 * Calendar-date math. Dates are `YYYY-MM-DD` keys; all arithmetic runs on
 * epoch days via `Date.UTC`, never on `+24h`, so DST cannot shift a day.
 */

/** Calendar date as `YYYY-MM-DD`. */
export type DateKey = string;

/** 0 = Sunday … 6 = Saturday. */
export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface DateParts {
  year: number;
  month: number; // 1-12
  day: number; // 1-31
}

const MS_PER_DAY = 86_400_000;
const DATE_KEY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

function pad(value: number, width: number): string {
  return String(value).padStart(width, '0');
}

/**
 * Milliseconds since the epoch for a wall-clock time interpreted as UTC.
 * `month` is 1-12. Uses `setUTCFullYear` so years 0-99 are not remapped to 1900+.
 */
export function utcMs(
  year: number,
  month: number,
  day: number,
  hours = 0,
  minutes = 0,
  seconds = 0,
  milliseconds = 0,
): number {
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  date.setUTCHours(hours, minutes, seconds, milliseconds);
  return date.getTime();
}

export function toDateKey(year: number, month: number, day: number): DateKey {
  return `${pad(year, 4)}-${pad(month, 2)}-${pad(day, 2)}`;
}

/** Splits a key without validating it; use `parseDateKey` for untrusted input. */
export function splitDateKey(key: DateKey): DateParts {
  const [year, month, day] = key.split('-').map(Number);
  return { year, month, day };
}

/** Strict parse: `YYYY-MM-DD` with an existing calendar date, otherwise `null`. */
export function parseDateKey(input: string): DateParts | null {
  const match = DATE_KEY_PATTERN.exec(input);
  if (!match) {
    return null;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month)) {
    return null;
  }
  return { year, month, day };
}

export function toEpochDay(key: DateKey): number {
  const { year, month, day } = splitDateKey(key);
  return Math.round(utcMs(year, month, day) / MS_PER_DAY);
}

export function fromEpochDay(epochDay: number): DateKey {
  const date = new Date(epochDay * MS_PER_DAY);
  return toDateKey(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate());
}

export function addDays(key: DateKey, days: number): DateKey {
  return fromEpochDay(toEpochDay(key) + days);
}

export function dayOfWeek(key: DateKey): DayOfWeek {
  return new Date(toEpochDay(key) * MS_PER_DAY).getUTCDay() as DayOfWeek;
}

/** `month` is 1-12. */
export function daysInMonth(year: number, month: number): number {
  const date = new Date(0);
  // Day 0 of the next (0-based) month index is the last day of `month`.
  date.setUTCFullYear(year, month, 0);
  return date.getUTCDate();
}

/** Adds months; the day is clamped to the target month's length (2027-01-31 + 1 → 2027-02-28). */
export function addMonthsClamped(key: DateKey, months: number): DateKey {
  const { year, month, day } = splitDateKey(key);
  const total = year * 12 + (month - 1) + months;
  const targetYear = Math.floor(total / 12);
  const targetMonth = total - targetYear * 12 + 1;
  const targetDay = Math.min(day, daysInMonth(targetYear, targetMonth));
  return toDateKey(targetYear, targetMonth, targetDay);
}

/** Returns -1, 0 or 1. Valid keys compare correctly as strings. */
export function compareDateKeys(a: DateKey, b: DateKey): -1 | 0 | 1 {
  if (a < b) {
    return -1;
  }
  return a > b ? 1 : 0;
}
