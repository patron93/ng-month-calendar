import type { DateKey } from '../engine';
import { MONTH_KEY_LENGTH } from './month-calendar.constants';
import type { CalendarClassValue } from './month-calendar.models';

/** Normalizes a class callback result to a list of class names. */
export function toClassList(value: CalendarClassValue): string[] {
  if (!value) {
    return [];
  }
  return Array.isArray(value) ? value : [value];
}

/** Whether two date keys fall in the same month. */
export function isSameMonth(a: DateKey, b: DateKey): boolean {
  return a.slice(0, MONTH_KEY_LENGTH) === b.slice(0, MONTH_KEY_LENGTH);
}
