import { resolveFirstDayOfWeek, resolveWeekend, resolveTimeZone } from '../date-time';
import { InvalidEvent, normalizeEvents } from '../events';
import { buildMonthGrid, WeeksMode } from '../grid';
import { DEFAULT_MAX_VISIBLE } from './layout.constants';
import { layoutWeek } from './layout.helpers';
import { CreateMonthViewOptions, MonthView, MultiDayMode, OverflowMode } from './layout.models';
import { applyOverflow } from './overflow.helpers';

/** Grid, visible range, per-week event layout and invalid events for one month. */
export function createMonthView<T = unknown>(options: CreateMonthViewOptions<T>): MonthView<T> {
  const timeZone = resolveTimeZone(options.timeZone);
  const locale = options.locale ?? Intl.DateTimeFormat().resolvedOptions().locale;
  const firstDayOfWeek = options.firstDayOfWeek ?? resolveFirstDayOfWeek(locale);

  const grid = buildMonthGrid({
    viewDate: options.viewDate,
    timeZone,
    firstDayOfWeek,
    weeks: options.weeks ?? WeeksMode.Fixed,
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

  const multiDayMode = options.multiDayMode ?? MultiDayMode.Span;
  const overflow = options.overflow ?? OverflowMode.More;
  const maxVisible = options.maxVisible ?? DEFAULT_MAX_VISIBLE;

  const weeks = grid.weeks.map((week) =>
    applyOverflow(week, layoutWeek(week.days, normalized, multiDayMode), { overflow, maxVisible }),
  );

  return { grid, range: grid.range, weeks, invalid };
}
