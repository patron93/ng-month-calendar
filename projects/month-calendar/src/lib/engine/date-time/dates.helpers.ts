/**
 * Calendar-date math. Dates are `YYYY-MM-DD` keys; all arithmetic runs on
 * epoch days via `Date.UTC`, never on `+24h`, so DST cannot shift a day.
 */

import {
  DATE_KEY,
  MONTHS_PER_YEAR,
  MONTH_DAY_DIGITS,
  MS_PER_DAY,
  YEAR_DIGITS,
} from './date-time.constants';
import { DateKey, DateParts, DayOfWeek } from './date-time.models';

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
  return `${pad(year, YEAR_DIGITS)}-${pad(month, MONTH_DAY_DIGITS)}-${pad(day, MONTH_DAY_DIGITS)}`;
}

/** Splits a key without validating it; use `parseDateKey` for untrusted input. */
export function splitDateKey(key: DateKey): DateParts {
  const [year, month, day] = key.split('-').map(Number);
  return { year, month, day };
}

/** Strict parse: `YYYY-MM-DD` with an existing calendar date, otherwise `null`. */
export function parseDateKey(input: string): DateParts | null {
  const match = DATE_KEY.exec(input);
  if (!match) {
    return null;
  }
  const [, yearPart, monthPart, dayPart] = match;
  const year = Number(yearPart);
  const month = Number(monthPart);
  const day = Number(dayPart);
  if (month < 1 || month > MONTHS_PER_YEAR || day < 1 || day > daysInMonth(year, month)) {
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
  const total = year * MONTHS_PER_YEAR + (month - 1) + months;
  const targetYear = Math.floor(total / MONTHS_PER_YEAR);
  const targetMonth = total - targetYear * MONTHS_PER_YEAR + 1;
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
