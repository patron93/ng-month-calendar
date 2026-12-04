import { DayOfWeek } from './dates';
import { CalendarEvent, InvalidEvent, normalizeEvents } from './events';
import { buildMonthGrid, MonthGrid } from './grid';
import { resolveFirstDayOfWeek, resolveWeekend } from './locale';
import { layoutWeek, MultiDayMode } from './layout';
import { applyOverflow, OverflowMode, WeekLayout } from './overflow';
import { VisibleRange } from './range';
import { resolveTimeZone } from './time-zone';

export interface CreateMonthViewOptions<T = unknown> {
  /** Any instant inside the month to show. */
  viewDate: Date;
  events: readonly CalendarEvent<T>[];
  /** IANA zone; defaults to the browser's zone. */
  timeZone?: string;
  /** Defaults to the runtime's default locale. */
  locale?: string;
  /** Defaults to the first day of the week for `locale`. */
  firstDayOfWeek?: DayOfWeek;
  /** Defaults to `fixed` (6 rows). */
  weeks?: 'fixed' | 'auto';
  /** Defaults to `span`. */
  multiDayMode?: MultiDayMode;
  /** Defaults to `more`. */
  overflow?: OverflowMode;
  /** Defaults to 3. */
  maxVisible?: number;
  /** Current instant, used for `isToday`. */
  now: Date;
  onInvalid?: (invalid: InvalidEvent<T>) => void;
}

export interface MonthView<T = unknown> {
  grid: MonthGrid;
  range: VisibleRange;
  weeks: WeekLayout<T>[];
  invalid: InvalidEvent<T>[];
}

const DEFAULT_MAX_VISIBLE = 3;

/** Grid, visible range, per-week event layout and invalid events for one month. */
export function createMonthView<T = unknown>(options: CreateMonthViewOptions<T>): MonthView<T> {
  const timeZone = resolveTimeZone(options.timeZone);
  const locale = options.locale ?? Intl.DateTimeFormat().resolvedOptions().locale;
  const firstDayOfWeek = options.firstDayOfWeek ?? resolveFirstDayOfWeek(locale);

  const grid = buildMonthGrid({
    viewDate: options.viewDate,
    timeZone,
    firstDayOfWeek,
    weeks: options.weeks ?? 'fixed',
    weekend: resolveWeekend(locale),
    now: options.now,
  });

  const invalid: InvalidEvent<T>[] = [];
  const normalized = normalizeEvents(options.events, {
    timeZone,
    onInvalid: (entry) => {
      invalid.push(entry);
      options.onInvalid?.(entry);
    },
  });

  const multiDayMode = options.multiDayMode ?? 'span';
  const overflow = options.overflow ?? 'more';
  const maxVisible = options.maxVisible ?? DEFAULT_MAX_VISIBLE;

  const weeks = grid.weeks.map((week) =>
    applyOverflow(week, layoutWeek(week.days, normalized, multiDayMode), { overflow, maxVisible }),
  );

  return { grid, range: grid.range, weeks, invalid };
}
