import { addDays, addMonthsClamped, DateKey, DayOfWeek, dayOfWeek } from './dates';

export interface FocusTargetOptions {
  firstDayOfWeek: DayOfWeek;
  /** Left/Right swap meaning when the calendar is laid out right-to-left. */
  rtl: boolean;
}

/**
 * Date that receives focus after `key` is pressed on the cell for `date`, or `null` when the
 * key is not a navigation key. Home/End move to the first/last column of the week.
 */
export function focusTarget(key: string, date: DateKey, opts: FocusTargetOptions): DateKey | null {
  switch (key) {
    case 'ArrowLeft':
      return addDays(date, opts.rtl ? 1 : -1);
    case 'ArrowRight':
      return addDays(date, opts.rtl ? -1 : 1);
    case 'ArrowUp':
      return addDays(date, -7);
    case 'ArrowDown':
      return addDays(date, 7);
    case 'Home':
      return addDays(date, -column(date, opts.firstDayOfWeek));
    case 'End':
      return addDays(date, 6 - column(date, opts.firstDayOfWeek));
    case 'PageUp':
      return addMonthsClamped(date, -1);
    case 'PageDown':
      return addMonthsClamped(date, 1);
    default:
      return null;
  }
}

/** Column of `date` in a week that starts on `firstDayOfWeek` (0 = first column). */
function column(date: DateKey, firstDayOfWeek: DayOfWeek): number {
  return (dayOfWeek(date) - firstDayOfWeek + 7) % 7;
}
