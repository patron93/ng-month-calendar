import { toEpochDay } from './dates.helpers';
import { DAYS_PER_WEEK } from './engine.constants';
import {
  CalendarDay,
  DateKey,
  EventPlacement,
  EventPosition,
  Lanes,
  LayoutPlacementFields,
  MultiDayMode,
  NormalizedEvent,
} from './engine.models';
import { compareEvents } from './order.helpers';

function positionOf(isStartingHere: boolean, isEndingHere: boolean): EventPosition {
  if (isStartingHere && isEndingHere) {
    return EventPosition.Single;
  }
  if (isStartingHere) {
    return EventPosition.Start;
  }
  return isEndingHere ? EventPosition.End : EventPosition.Middle;
}

function claimLane(lanes: Lanes, startCol: number, span: number): number {
  const columns = Array.from({ length: span }, (_, offset) => startCol + offset);
  let lane = 0;
  while (lane < lanes.length && columns.some((column) => lanes[lane][column])) {
    lane++;
  }
  if (lane === lanes.length) {
    lanes.push(Array.from({ length: DAYS_PER_WEEK }, () => false));
  }
  for (const column of columns) {
    lanes[lane][column] = true;
  }
  return lane;
}

function placementOf<T>(
  event: NormalizedEvent<T>,
  fields: LayoutPlacementFields<T>,
): EventPlacement<T> {
  return {
    event: event.event,
    startDate: event.startDate,
    endDate: event.endDate,
    isAllDay: event.isAllDay,
    isMultiDay: event.isMultiDay,
    startMinutes: event.startMinutes,
    ...fields,
  };
}

/**
 * Places the events of one week row. Input is every normalized event; those
 * that intersect the week are laid out in `compareEvents` order. Placements
 * come back in that same order.
 */
export function layoutWeek<T>(
  weekDays: readonly CalendarDay[],
  events: readonly NormalizedEvent<T>[],
  mode: MultiDayMode,
): EventPlacement<T>[] {
  const first = weekDays[0].date;
  const last = weekDays[weekDays.length - 1].date;
  const sorted = events
    .filter((event) => event.endDate >= first && event.startDate <= last)
    .sort((a, b) => compareEvents(a, b));

  return mode === MultiDayMode.Span
    ? spanPlacements(sorted, first, last)
    : repeatPlacements(sorted, weekDays);
}

function spanPlacements<T>(
  sorted: NormalizedEvent<T>[],
  first: DateKey,
  last: DateKey,
): EventPlacement<T>[] {
  const lanes: Lanes = [];
  return sorted.map((event) => {
    const clippedStart = event.startDate > first ? event.startDate : first;
    const clippedEnd = event.endDate < last ? event.endDate : last;
    const startCol = toEpochDay(clippedStart) - toEpochDay(first);
    const span = toEpochDay(clippedEnd) - toEpochDay(clippedStart) + 1;
    const isContinuedBefore = event.startDate < first;
    const isContinuedAfter = event.endDate > last;
    return placementOf(event, {
      startCol,
      span,
      lane: claimLane(lanes, startCol, span),
      isContinuedBefore,
      isContinuedAfter,
      position: positionOf(!isContinuedBefore, !isContinuedAfter),
    });
  });
}

function repeatPlacements<T>(
  sorted: NormalizedEvent<T>[],
  weekDays: readonly CalendarDay[],
): EventPlacement<T>[] {
  const countPerColumn = Array.from({ length: weekDays.length }, () => 0);
  const placements: EventPlacement<T>[] = [];
  for (const event of sorted) {
    weekDays.forEach((day, column) => {
      if (day.date < event.startDate || day.date > event.endDate) {
        return;
      }
      const isContinuedBefore = event.startDate < day.date;
      const isContinuedAfter = event.endDate > day.date;
      placements.push(
        placementOf(event, {
          startCol: column,
          span: 1,
          lane: countPerColumn[column]++,
          isContinuedBefore,
          isContinuedAfter,
          position: positionOf(!isContinuedBefore, !isContinuedAfter),
        }),
      );
    });
  }
  return placements;
}
