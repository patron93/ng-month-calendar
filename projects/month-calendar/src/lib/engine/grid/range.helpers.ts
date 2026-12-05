import { addDays, DateKey, startOfDayInstant } from '../date-time';
import { VisibleRange } from './grid.models';

export function createVisibleRange(start: DateKey, end: DateKey, timeZone: string): VisibleRange {
  return {
    start,
    end,
    startInstant: startOfDayInstant(start, timeZone),
    endInstantExclusive: startOfDayInstant(addDays(end, 1), timeZone),
  };
}
