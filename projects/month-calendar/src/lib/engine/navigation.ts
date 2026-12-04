import { addMonthsClamped, DateKey } from './dates';
import { startOfDayInstant, zonedDateTime } from './time-zone';

/** Calendar date of `now` in `timeZone`. */
export function todayDate(now: Date, timeZone: string): DateKey {
  return zonedDateTime(now, timeZone).date;
}

/** Start-of-day instant of the month `delta` months away from `viewDate`'s date in `timeZone`. */
export function navigateMonth(viewDate: Date, delta: number, timeZone: string): Date {
  const current = zonedDateTime(viewDate, timeZone).date;
  return startOfDayInstant(addMonthsClamped(current, delta), timeZone);
}
