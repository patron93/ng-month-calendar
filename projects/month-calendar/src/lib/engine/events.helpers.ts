import { addDays, parseDateKey, toEpochDay } from './dates.helpers';
import {
  DATE_ONLY,
  ISO_DATE_PREFIX,
  LOCAL_DATE_TIME,
  MAX_HOUR,
  MAX_MINUTE,
  MAX_SECOND,
  MILLISECOND_DIGITS,
  MINUTES_PER_HOUR,
  MS_PER_SECOND,
} from './engine.constants';
import {
  CalendarEvent,
  DateKey,
  InvalidEvent,
  InvalidReason,
  NormalizedEvent,
  NormalizeEventsOptions,
  Outcome,
  ParsedPoint,
} from './engine.models';
import { startOfDayInstant, wallTimeToInstant, zonedDateTime } from './time-zone.helpers';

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
    if (!parseDateKey(datePart) || hour > MAX_HOUR || minute > MAX_MINUTE || second > MAX_SECOND) {
      return null;
    }
    const wallMs = wallTimeToInstant(
      datePart,
      hour * MINUTES_PER_HOUR + minute,
      timeZone,
    ).getTime();
    const fractionMs = Number(
      (fraction + '0'.repeat(MILLISECOND_DIGITS)).slice(0, MILLISECOND_DIGITS),
    );
    return {
      date: datePart,
      allDayDate: datePart,
      ms: wallMs + second * MS_PER_SECOND + fractionMs,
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

function buildAllDay<T>(
  event: CalendarEvent<T>,
  index: number,
  startDate: DateKey,
  endDate: DateKey,
  timeZone: string,
): Outcome<T> {
  if (endDate < startDate) {
    return { reason: InvalidReason.EndBeforeStart };
  }
  return {
    normalized: {
      event,
      index,
      isAllDay: true,
      startDate,
      endDate,
      startMs: startOfDayInstant(startDate, timeZone).getTime(),
      endMs: startOfDayInstant(addDays(endDate, 1), timeZone).getTime(),
      startMinutes: 0,
      durationDays: toEpochDay(endDate) - toEpochDay(startDate) + 1,
      isMultiDay: toEpochDay(endDate) > toEpochDay(startDate),
    },
  };
}

function normalizeOne<T>(event: CalendarEvent<T>, index: number, timeZone: string): Outcome<T> {
  const start = parsePoint(event.start, timeZone);
  if (!start) {
    return { reason: InvalidReason.UnparseableDate };
  }
  const end = event.end === undefined ? start : parsePoint(event.end, timeZone);
  if (!end) {
    return { reason: InvalidReason.UnparseableDate };
  }

  if (start.ms === null || event.isAllDay === true) {
    return buildAllDay(event, index, start.allDayDate, end.allDayDate, timeZone);
  }

  const startMs = start.ms;
  // A date-only end on a timed event is the start of that day in the zone.
  const endMs = end.ms ?? startOfDayInstant(end.date, timeZone).getTime();
  if (endMs < startMs) {
    return { reason: InvalidReason.EndBeforeStart };
  }

  const startDate = start.date;
  const endDate = endMs > startMs ? zonedDateTime(new Date(endMs - 1), timeZone).date : startDate;
  const durationDays = toEpochDay(endDate) - toEpochDay(startDate) + 1;
  return {
    normalized: {
      event,
      index,
      isAllDay: false,
      startDate,
      endDate,
      startMs,
      endMs,
      startMinutes: zonedDateTime(new Date(startMs), timeZone).minutes,
      durationDays,
      isMultiDay: durationDays > 1,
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
      const invalid: InvalidEvent<T> = { event, reason: outcome.reason };
      options.onInvalid?.(invalid);
    }
  });
  return normalized;
}
