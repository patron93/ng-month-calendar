import { addDays, dayOfWeek, DateKey, DayOfWeek, daysInMonth, splitDateKey, toDateKey } from './dates';
import { createVisibleRange, VisibleRange } from './range';
import { todayDate } from './navigation';
import { zonedDateTime } from './time-zone';

export interface BuildMonthGridOptions {
  /** Any instant inside the month to show; its month is taken in `timeZone`. */
  viewDate: Date;
  timeZone: string;
  firstDayOfWeek: DayOfWeek;
  /** `fixed` always has 6 rows; `auto` has as many as the month needs. */
  weeks: 'fixed' | 'auto';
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

export function buildMonthGrid(options: BuildMonthGridOptions): MonthGrid {
  const { viewDate, timeZone, firstDayOfWeek, weeks, weekend, now } = options;

  const { year, month } = splitDateKey(zonedDateTime(viewDate, timeZone).date);
  const firstOfMonth = toDateKey(year, month, 1);
  const leadingDays = (dayOfWeek(firstOfMonth) - firstDayOfWeek + 7) % 7;
  const rowCount = weeks === 'fixed' ? 6 : Math.ceil((leadingDays + daysInMonth(year, month)) / 7);
  const gridStart = addDays(firstOfMonth, -leadingDays);
  const today = todayDate(now, timeZone);

  const rows: CalendarWeek[] = [];
  for (let index = 0; index < rowCount; index++) {
    const days: CalendarDay[] = [];
    for (let column = 0; column < 7; column++) {
      const date = addDays(gridStart, index * 7 + column);
      const parts = splitDateKey(date);
      const dow = dayOfWeek(date);
      days.push({
        date,
        year: parts.year,
        month: parts.month,
        day: parts.day,
        dayOfWeek: dow,
        column,
        isToday: date === today,
        isWeekend: weekend.includes(dow),
        isOutside: parts.year !== year || parts.month !== month,
      });
    }
    rows.push({ index, days });
  }

  const gridEnd = addDays(gridStart, rowCount * 7 - 1);
  return {
    year,
    month,
    weeks: rows,
    range: createVisibleRange(gridStart, gridEnd, timeZone),
  };
}
