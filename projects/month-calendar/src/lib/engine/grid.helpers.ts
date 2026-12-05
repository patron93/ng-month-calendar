import { addDays, dayOfWeek, daysInMonth, splitDateKey, toDateKey } from './dates.helpers';
import { DAYS_PER_WEEK, FIXED_WEEK_ROW_COUNT } from './engine.constants';
import {
  BuildMonthGridOptions,
  CalendarDay,
  CalendarWeek,
  DateKey,
  MonthGrid,
  WeeksMode,
} from './engine.models';
import { createVisibleRange } from './range.helpers';
import { todayDate } from './navigation.helpers';
import { zonedDateTime } from './time-zone.helpers';

export function buildMonthGrid(options: BuildMonthGridOptions): MonthGrid {
  const { viewDate, timeZone, firstDayOfWeek, weeks, weekend, now } = options;

  const { year, month } = splitDateKey(zonedDateTime(viewDate, timeZone).date);
  const firstOfMonth = toDateKey(year, month, 1);
  const leadingDays = (dayOfWeek(firstOfMonth) - firstDayOfWeek + DAYS_PER_WEEK) % DAYS_PER_WEEK;
  const rowCount =
    weeks === WeeksMode.Fixed
      ? FIXED_WEEK_ROW_COUNT
      : Math.ceil((leadingDays + daysInMonth(year, month)) / DAYS_PER_WEEK);
  const gridStart = addDays(firstOfMonth, -leadingDays);
  const today = todayDate(now, timeZone);

  const rows: CalendarWeek[] = [];
  for (let index = 0; index < rowCount; index++) {
    const days: CalendarDay[] = [];
    for (let column = 0; column < DAYS_PER_WEEK; column++) {
      const date: DateKey = addDays(gridStart, index * DAYS_PER_WEEK + column);
      const parts = splitDateKey(date);
      const weekday = dayOfWeek(date);
      days.push({
        date,
        year: parts.year,
        month: parts.month,
        day: parts.day,
        dayOfWeek: weekday,
        column,
        isToday: date === today,
        isWeekend: weekend.includes(weekday),
        isOutside: parts.year !== year || parts.month !== month,
      });
    }
    rows.push({ index, days });
  }

  const gridEnd = addDays(gridStart, rowCount * DAYS_PER_WEEK - 1);
  return {
    year,
    month,
    weeks: rows,
    range: createVisibleRange(gridStart, gridEnd, timeZone),
  };
}
