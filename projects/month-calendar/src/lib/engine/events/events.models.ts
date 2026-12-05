/** Event types of the events folder. */
import type { DateKey } from '../date-time';

/** Why an event was skipped during normalization. */
export enum InvalidReason {
  UnparseableDate = 'unparseable-date',
  EndBeforeStart = 'end-before-start',
}

export interface CalendarEvent<T = unknown> {
  id: string | number;
  title: string;
  /** ISO string or Date; date-only `YYYY-MM-DD` makes the event all-day. */
  start: Date | string;
  /** Omitted → same as `start`. All-day `end` is inclusive; timed `end` is exclusive. */
  end?: Date | string;
  isAllDay?: boolean;
  color?: string;
  textColor?: string;
  cssClass?: string | string[];
  /** Consumer payload, passed to templates untouched. */
  data?: T;
}

/**
 * An event resolved to calendar dates in the target time zone.
 * `endDate` is inclusive. `startMs` / `endMs` are instants; for all-day events
 * they are the start of `startDate` and the start of the day after `endDate`.
 */
export interface NormalizedEvent<T = unknown> {
  event: CalendarEvent<T>;
  /** Position in the input array. */
  index: number;
  isAllDay: boolean;
  startDate: DateKey;
  endDate: DateKey;
  startMs: number;
  endMs: number;
  /** Minutes since local midnight in the target zone; 0 for all-day events. */
  startMinutes: number;
  durationDays: number;
  isMultiDay: boolean;
}

export interface InvalidEvent<T = unknown> {
  event: CalendarEvent<T>;
  reason: InvalidReason;
}

export interface NormalizeEventsOptions<T = unknown> {
  timeZone: string;
  onInvalid?: (invalid: InvalidEvent<T>) => void;
}

/** One parsed `start`/`end` value. */
export interface ParsedPoint {
  /**
   * Calendar date in the zone: the literal date for date-only and wall-time strings, the zone
   * date for instants.
   */
  date: DateKey;
  /**
   * Date an all-day event takes from this value: the literal date of an ISO string, otherwise
   * `date`.
   */
  allDayDate: DateKey;
  /** Instant; `null` for date-only strings. */
  ms: number | null;
}

export type Outcome<T> = { normalized: NormalizedEvent<T> } | { reason: InvalidReason };
