import type { CalendarDay, CalendarEvent, EventPlacement } from '../engine';

export interface CalendarDayClick<T = unknown> {
  day: CalendarDay;
  events: CalendarEvent<T>[];
}

export interface CalendarEventClick<T = unknown> {
  event: CalendarEvent<T>;
  day: CalendarDay;
  placement: EventPlacement<T>;
}

export interface CalendarMoreClick<T = unknown> {
  day: CalendarDay;
  hidden: CalendarEvent<T>[];
}

export type CalendarClassValue = string | string[] | null | undefined;
