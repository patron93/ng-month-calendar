import { CalendarEvent } from 'ng-month-calendar';

export enum CalendarWidgetEventKind {
  Event = 'event',
  Learning = 'learning',
  Holiday = 'holiday',
  Vacation = 'vacation',
  PlannedVacation = 'planned-vacation',
}

/** Kinds that show as dots and in the events list. */
export type CalendarWidgetListedKind =
  | CalendarWidgetEventKind.Event
  | CalendarWidgetEventKind.Learning
  | CalendarWidgetEventKind.Holiday;

export enum CalendarWidgetTab {
  All = 'all',
  Events = 'event',
  Learning = 'learning',
  Holidays = 'holiday',
}

export interface CalendarWidgetPayload {
  kind: CalendarWidgetEventKind;
  subtitle?: string;
}

export type CalendarWidgetEvent = CalendarEvent<CalendarWidgetPayload>;

export interface CalendarWidgetDayInfo {
  isVacation: boolean;
  isPlanned: boolean;
  dots: CalendarWidgetListedKind[];
}

export interface CalendarWidgetPopoverDay {
  items: CalendarWidgetEvent[];
  isVacation: boolean;
  isPlanned: boolean;
}

export interface GetCalendarWidgetEventsReq {
  /** `YYYY-MM-DD`, inclusive. */
  start: string;
  /** `YYYY-MM-DD`, inclusive. */
  end: string;
}

export interface GetCalendarWidgetEventsRes {
  events: CalendarWidgetEvent[];
}
