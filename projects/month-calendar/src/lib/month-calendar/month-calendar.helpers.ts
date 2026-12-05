import type { CalendarClassValue } from './month-calendar.models';

/** Normalizes a class callback result to a list of class names. */
export function toClassList(value: CalendarClassValue): string[] {
  if (!value) {
    return [];
  }
  return Array.isArray(value) ? value : [value];
}
