import { addDays, DateKey, parseDateKey, toEpochDay } from './dates';
import { startOfDayInstant, wallTimeToInstant, zonedDateTime } from './time-zone';

export interface CalendarEvent<T = unknown> {
  id: string | number;
  title: string;
  /** ISO string or Date; date-only `YYYY-MM-DD` makes the event all-day. */
  start: Date | string;
  /** Omitted → same as `start`. All-day `end` is inclusive; timed `end` is exclusive. */
  end?: Date | string;
  allDay?: boolean;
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
  allDay: boolean;
  startDate: DateKey;
  endDate: DateKey;
  startMs: number;
  endMs: number;
  /** Minutes since local midnight in the target zone; 0 for all-day events. */
  startMinutes: number;
  durationDays: number;
  multiDay: boolean;
}

export type InvalidReason = 'unparseable-date' | 'end-before-start';

export interface InvalidEvent<T = unknown> {
  event: CalendarEvent<T>;
  reason: InvalidReason;
}

export interface NormalizeEventsOptions<T = unknown> {
  timeZone: string;
  onInvalid?: (invalid: InvalidEvent<T>) => void;
}

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;
const LOCAL_DATE_TIME = /^(\d{4}-\d{2}-\d{2})[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d+))?)?$/;
const ISO_DATE_PREFIX = /^\d{4}-\d{2}-\d{2}/;

interface ParsedPoint {
  /** Calendar date in the zone: the literal date for date-only and wall-time strings, the zone date for instants. */
  date: DateKey;
  /** Date an all-day event takes from this value: the literal date of an ISO string, otherwise `date`. */
  allDayDate: DateKey;
  /** Instant; `null` for date-only strings. */
  ms: number | null;
}

/** Parses one `start`/`end` value. `null` means unparseable. */
function parsePoint(value: Date | string, timeZone: string): ParsedPoint | null {
  if (value instanceof Date) {
    const ms = value.getTime();
    if (Number.isNaN(ms)) {
      return null;
    }
    const date = zonedDateTime(value, timeZone).date;
    return { date, allDayDate: date, ms };
  }

  if (DATE_ONLY.test(value)) {
    return parseDateKey(value) ? { date: value, allDayDate: value, ms: null } : null;
  }

  const local = LOCAL_DATE_TIME.exec(value);
  if (local) {
    const [, datePart, hours, minutes, seconds = '0', fraction = ''] = local;
    const hour = Number(hours);
    const minute = Number(minutes);
    const second = Number(seconds);
    if (!parseDateKey(datePart) || hour > 23 || minute > 59 || second > 59) {
      return null;
    }
    const wallMs = wallTimeToInstant(datePart, hour * 60 + minute, timeZone).getTime();
    return {
      date: datePart,
      allDayDate: datePart,
      ms: wallMs + second * 1000 + Number((fraction + '000').slice(0, 3)),
    };
  }

  const ms = Date.parse(value);
  if (Number.isNaN(ms)) {
    return null;
  }
  // An all-day ISO datetime takes its first 10 characters; a timed one takes its zone date.
  const date = zonedDateTime(new Date(ms), timeZone).date;
  const prefix = ISO_DATE_PREFIX.exec(value)?.[0];
  const allDayDate = prefix && parseDateKey(prefix) ? prefix : date;
  return { date, allDayDate, ms };
}

type Outcome<T> = { normalized: NormalizedEvent<T> } | { reason: InvalidReason };

function buildAllDay<T>(event: CalendarEvent<T>, index: number, startDate: DateKey, endDate: DateKey, timeZone: string): Outcome<T> {
  if (endDate < startDate) {
    return { reason: 'end-before-start' };
  }
  return {
    normalized: {
      event,
      index,
      allDay: true,
      startDate,
      endDate,
      startMs: startOfDayInstant(startDate, timeZone).getTime(),
      endMs: startOfDayInstant(addDays(endDate, 1), timeZone).getTime(),
      startMinutes: 0,
      durationDays: toEpochDay(endDate) - toEpochDay(startDate) + 1,
      multiDay: toEpochDay(endDate) > toEpochDay(startDate),
    },
  };
}

function normalizeOne<T>(event: CalendarEvent<T>, index: number, timeZone: string): Outcome<T> {
  const start = parsePoint(event.start, timeZone);
  if (!start) {
    return { reason: 'unparseable-date' };
  }
  const end = event.end === undefined ? start : parsePoint(event.end, timeZone);
  if (!end) {
    return { reason: 'unparseable-date' };
  }

  if (start.ms === null || event.allDay === true) {
    return buildAllDay(event, index, start.allDayDate, end.allDayDate, timeZone);
  }

  const startMs = start.ms;
  // A date-only end on a timed event is the start of that day in the zone.
  const endMs = end.ms ?? startOfDayInstant(end.date, timeZone).getTime();
  if (endMs < startMs) {
    return { reason: 'end-before-start' };
  }

  const startDate = start.date;
  const endDate = endMs > startMs ? zonedDateTime(new Date(endMs - 1), timeZone).date : startDate;
  const durationDays = toEpochDay(endDate) - toEpochDay(startDate) + 1;
  return {
    normalized: {
      event,
      index,
      allDay: false,
      startDate,
      endDate,
      startMs,
      endMs,
      startMinutes: zonedDateTime(new Date(startMs), timeZone).minutes,
      durationDays,
      multiDay: durationDays > 1,
    },
  };
}

/**
 * Resolves events to calendar dates in `timeZone`, in input order. Invalid
 * events are skipped and reported once each through `onInvalid`.
 */
export function normalizeEvents<T>(
  events: readonly CalendarEvent<T>[],
  options: NormalizeEventsOptions<T>,
): NormalizedEvent<T>[] {
  const normalized: NormalizedEvent<T>[] = [];
  events.forEach((event, index) => {
    const outcome = normalizeOne(event, index, options.timeZone);
    if ('normalized' in outcome) {
      normalized.push(outcome.normalized);
    } else {
      options.onInvalid?.({ event, reason: outcome.reason });
    }
  });
  return normalized;
}
