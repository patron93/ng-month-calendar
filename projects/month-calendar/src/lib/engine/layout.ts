import { DateKey, toEpochDay } from './dates';
import { CalendarEvent, NormalizedEvent } from './events';
import { CalendarDay } from './grid';
import { compareEvents } from './order';

export type MultiDayMode = 'span' | 'repeat';

/** Position of a placement relative to the whole event. */
export type EventPosition = 'single' | 'start' | 'middle' | 'end';

/**
 * One event drawn in one week row. `span` mode yields one placement per event
 * segment (clipped to the week); `repeat` mode yields one per covered day.
 * `startDate` / `endDate` are the whole event's dates; `startCol` / `span`
 * locate the placement inside the week.
 */
export interface EventPlacement<T = unknown> {
  event: CalendarEvent<T>;
  startCol: number;
  span: number;
  startDate: DateKey;
  endDate: DateKey;
  lane: number;
  continuesBefore: boolean;
  continuesAfter: boolean;
  position: EventPosition;
  allDay: boolean;
  multiDay: boolean;
  startMinutes: number;
}

type Lanes = boolean[][];

function positionOf(startsHere: boolean, endsHere: boolean): EventPosition {
  if (startsHere && endsHere) {
    return 'single';
  }
  if (startsHere) {
    return 'start';
  }
  return endsHere ? 'end' : 'middle';
}

function claimLane(lanes: Lanes, startCol: number, span: number): number {
  const columns = Array.from({ length: span }, (_, offset) => startCol + offset);
  let lane = 0;
  while (lane < lanes.length && columns.some((column) => lanes[lane][column])) {
    lane++;
  }
  if (lane === lanes.length) {
    lanes.push(Array.from({ length: 7 }, () => false));
  }
  for (const column of columns) {
    lanes[lane][column] = true;
  }
  return lane;
}

function placementOf<T>(
  event: NormalizedEvent<T>,
  fields: Pick<EventPlacement<T>, 'startCol' | 'span' | 'lane' | 'continuesBefore' | 'continuesAfter' | 'position'>,
): EventPlacement<T> {
  return {
    event: event.event,
    startDate: event.startDate,
    endDate: event.endDate,
    allDay: event.allDay,
    multiDay: event.multiDay,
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

  return mode === 'span' ? spanPlacements(sorted, first, last) : repeatPlacements(sorted, weekDays);
}

function spanPlacements<T>(sorted: NormalizedEvent<T>[], first: DateKey, last: DateKey): EventPlacement<T>[] {
  const lanes: Lanes = [];
  return sorted.map((event) => {
    const clippedStart = event.startDate > first ? event.startDate : first;
    const clippedEnd = event.endDate < last ? event.endDate : last;
    const startCol = toEpochDay(clippedStart) - toEpochDay(first);
    const span = toEpochDay(clippedEnd) - toEpochDay(clippedStart) + 1;
    const continuesBefore = event.startDate < first;
    const continuesAfter = event.endDate > last;
    return placementOf(event, {
      startCol,
      span,
      lane: claimLane(lanes, startCol, span),
      continuesBefore,
      continuesAfter,
      position: positionOf(!continuesBefore, !continuesAfter),
    });
  });
}

function repeatPlacements<T>(sorted: NormalizedEvent<T>[], weekDays: readonly CalendarDay[]): EventPlacement<T>[] {
  const countPerColumn = Array.from({ length: weekDays.length }, () => 0);
  const placements: EventPlacement<T>[] = [];
  for (const event of sorted) {
    weekDays.forEach((day, column) => {
      if (day.date < event.startDate || day.date > event.endDate) {
        return;
      }
      const continuesBefore = event.startDate < day.date;
      const continuesAfter = event.endDate > day.date;
      placements.push(
        placementOf(event, {
          startCol: column,
          span: 1,
          lane: countPerColumn[column]++,
          continuesBefore,
          continuesAfter,
          position: positionOf(!continuesBefore, !continuesAfter),
        }),
      );
    });
  }
  return placements;
}
