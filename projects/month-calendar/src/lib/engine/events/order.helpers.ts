import { NormalizedEvent } from './events.models';

function compareStrings(a: string, b: string): number {
  if (a < b) {
    return -1;
  }
  return a > b ? 1 : 0;
}

function compareIds(a: string | number, b: string | number): number {
  if (typeof a === 'number' && typeof b === 'number') {
    return a - b;
  }
  return compareStrings(String(a), String(b));
}

/**
 * Event order inside a day or week: all-day and multi-day events first (longer
 * first, then earlier start), then the rest by start; ties by title, id, input index.
 */
export function compareEvents<T>(a: NormalizedEvent<T>, b: NormalizedEvent<T>): number {
  const groupA = a.isAllDay || a.isMultiDay ? 0 : 1;
  const groupB = b.isAllDay || b.isMultiDay ? 0 : 1;
  if (groupA !== groupB) {
    return groupA - groupB;
  }
  if (groupA === 0 && a.durationDays !== b.durationDays) {
    return b.durationDays - a.durationDays;
  }
  if (a.startMs !== b.startMs) {
    return a.startMs - b.startMs;
  }
  const byTitle = compareStrings(a.event.title, b.event.title);
  if (byTitle !== 0) {
    return byTitle;
  }
  const byId = compareIds(a.event.id, b.event.id);
  if (byId !== 0) {
    return byId;
  }
  return a.index - b.index;
}
