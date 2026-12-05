import {
  addDays,
  addMonthsClamped,
  dayOfWeek,
  DAYS_PER_WEEK,
  DateKey,
  DayOfWeek,
} from '../date-time';
import { LAST_WEEK_COLUMN } from './keyboard.constants';
import { FocusTargetOptions, KeyboardKey } from './keyboard.models';

/**
 * Date that receives focus after `key` is pressed on the cell for `date`, or `null` when the
 * key is not a navigation key. Home/End move to the first/last column of the week.
 */
export function focusTarget(
  key: string,
  date: DateKey,
  options: FocusTargetOptions,
): DateKey | null {
  switch (key) {
    case KeyboardKey.ArrowLeft:
      return addDays(date, options.isRtl ? 1 : -1);
    case KeyboardKey.ArrowRight:
      return addDays(date, options.isRtl ? -1 : 1);
    case KeyboardKey.ArrowUp:
      return addDays(date, -DAYS_PER_WEEK);
    case KeyboardKey.ArrowDown:
      return addDays(date, DAYS_PER_WEEK);
    case KeyboardKey.Home:
      return addDays(date, -column(date, options.firstDayOfWeek));
    case KeyboardKey.End:
      return addDays(date, LAST_WEEK_COLUMN - column(date, options.firstDayOfWeek));
    case KeyboardKey.PageUp:
      return addMonthsClamped(date, -1);
    case KeyboardKey.PageDown:
      return addMonthsClamped(date, 1);
    default:
      return null;
  }
}

/** Column of `date` in a week that starts on `firstDayOfWeek` (0 = first column). */
function column(date: DateKey, firstDayOfWeek: DayOfWeek): number {
  return (dayOfWeek(date) - firstDayOfWeek + DAYS_PER_WEEK) % DAYS_PER_WEEK;
}
