import { CalendarDay, CalendarWeek } from './grid';
import { EventPlacement } from './layout';

export type OverflowMode = 'more' | 'scroll' | 'expand';

export interface OverflowOptions {
  overflow: OverflowMode;
  /** Used by `more`; floored, negative values count as 0. */
  maxVisible: number;
}

export interface DayLayout<T = unknown> {
  day: CalendarDay;
  /**
   * One entry per lane. A visible placement sits in the slot of its lane in
   * the column where it starts; every other entry is `null` (spacer, or the
   * lane continues from a bar that started earlier). Hidden placements are
   * never in a slot.
   */
  slots: (EventPlacement<T> | null)[];
  /** Every placement covering this day, in layout order. */
  events: EventPlacement<T>[];
  visible: EventPlacement<T>[];
  hidden: EventPlacement<T>[];
  hiddenCount: number;
}

export interface WeekLayout<T = unknown> {
  week: CalendarWeek;
  laneCount: number;
  days: DayLayout<T>[];
}

/**
 * Applies the overflow rule to one week's placements. `more` shows lanes below
 * `maxVisible`; `scroll` and `expand` show everything. `placements` must be in
 * layout order (as returned by `layoutWeek`).
 */
export function applyOverflow<T>(
  week: CalendarWeek,
  placements: readonly EventPlacement<T>[],
  options: OverflowOptions,
): WeekLayout<T> {
  const laneCount = placements.reduce((count, placement) => Math.max(count, placement.lane + 1), 0);
  const cutoff = options.overflow === 'more' ? visibleLaneLimit(options.maxVisible) : Infinity;

  const days = week.days.map((day: CalendarDay): DayLayout<T> => {
    const events = placements.filter(
      (placement) => placement.startCol <= day.column && day.column < placement.startCol + placement.span,
    );
    const visible = events.filter((placement) => placement.lane < cutoff);
    const hidden = events.filter((placement) => placement.lane >= cutoff);

    const slots: (EventPlacement<T> | null)[] = Array.from({ length: laneCount }, () => null);
    for (const placement of visible) {
      if (placement.startCol === day.column) {
        slots[placement.lane] = placement;
      }
    }
    return { day, slots, events, visible, hidden, hiddenCount: hidden.length };
  });

  return { week, laneCount, days };
}

function visibleLaneLimit(maxVisible: number): number {
  if (Number.isNaN(maxVisible)) {
    return 0;
  }
  return Math.max(0, Math.floor(maxVisible));
}
