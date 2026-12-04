import { addDays, DateKey } from './dates';
import { startOfDayInstant } from './time-zone';

/** Rendered grid range. `end` is inclusive; `endInstantExclusive` is the start of the day after `end`. */
export interface VisibleRange {
  start: DateKey;
  end: DateKey;
  startInstant: Date;
  endInstantExclusive: Date;
}

export function createVisibleRange(start: DateKey, end: DateKey, timeZone: string): VisibleRange {
  return {
    start,
    end,
    startInstant: startOfDayInstant(start, timeZone),
    endInstantExclusive: startOfDayInstant(addDays(end, 1), timeZone),
  };
}
