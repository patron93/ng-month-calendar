/** Grid types of the grid folder. */
import type { DateKey, DayOfWeek } from '../date-time';

/** Whether a month shows every week row or only the rows it needs. */
export enum WeeksMode {
  /** Always 6 rows. */
  Fixed = 'fixed',
  /** As many rows as the month needs. */
  Auto = 'auto',
}

export interface BuildMonthGridOptions {
  /** Any instant inside the month to show; its month is taken in `timeZone`. */
  viewDate: Date;
  timeZone: string;
  firstDayOfWeek: DayOfWeek;
  /** `fixed` always has 6 rows; `auto` has as many as the month needs. */
  weeks: WeeksMode;
  weekend: readonly DayOfWeek[];
  now: Date;
}

export interface CalendarDay {
  date: DateKey;
  year: number;
  month: number; // 1-12
  day: number;
  dayOfWeek: DayOfWeek;
  /** Position within the week row, 0-6. */
  column: number;
  isToday: boolean;
  isWeekend: boolean;
  /** Belongs to an adjacent month. */
  isOutside: boolean;
}

export interface CalendarWeek {
  index: number;
  days: CalendarDay[];
}

export interface MonthGrid {
  year: number;
  month: number; // 1-12
  weeks: CalendarWeek[];
  range: VisibleRange;
}

/**
 * Rendered grid range. `end` is inclusive; `endInstantExclusive` is the start of the day after
 * `end`.
 */
export interface VisibleRange {
  start: DateKey;
  end: DateKey;
  startInstant: Date;
  endInstantExclusive: Date;
}
