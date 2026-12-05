import { CalendarDay, CalendarWeek } from '../grid';
import {
  DayLayout,
  EventPlacement,
  OverflowMode,
  OverflowOptions,
  WeekLayout,
} from './layout.models';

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
  const cutoff =
    options.overflow === OverflowMode.More ? visibleLaneLimit(options.maxVisible) : Infinity;

  const days = week.days.map((day: CalendarDay): DayLayout<T> => {
    const events = placements.filter(
      (placement) =>
        placement.startCol <= day.column && day.column < placement.startCol + placement.span,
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
