import { addDays } from './dates.helpers';
import { DateKey, VisibleRange } from './engine.models';
import { startOfDayInstant } from './time-zone.helpers';

export function createVisibleRange(start: DateKey, end: DateKey, timeZone: string): VisibleRange {
  return {
    start,
    end,
    startInstant: startOfDayInstant(start, timeZone),
    endInstantExclusive: startOfDayInstant(addDays(end, 1), timeZone),
  };
}
