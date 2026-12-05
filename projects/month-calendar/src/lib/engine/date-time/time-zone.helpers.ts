import {
  BISECTION_DIVISOR,
  HOURS_PER_DAY,
  MINUTES_PER_HOUR,
  MS_PER_DAY,
  MS_PER_MINUTE,
  MS_PER_SECOND,
  TIME_ZONE_FORMAT_LOCALE,
  TIME_ZONE_HOUR_CYCLE,
} from './date-time.constants';
import { DateKey, WallParts, ZonedDateTime } from './date-time.models';
import { splitDateKey, toDateKey, utcMs } from './dates.helpers';

const formatters = new Map<string, Intl.DateTimeFormat>();

/** Explicit zone, or the browser's zone when omitted. */
export function resolveTimeZone(timeZone?: string): string {
  return timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
}

function formatterFor(timeZone: string): Intl.DateTimeFormat {
  let formatter = formatters.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(TIME_ZONE_FORMAT_LOCALE, {
      timeZone,
      hourCycle: TIME_ZONE_HOUR_CYCLE,
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
    });
    formatters.set(timeZone, formatter);
  }
  return formatter;
}

function wallPartsAt(instantMs: number, timeZone: string): WallParts {
  const parts = formatterFor(timeZone).formatToParts(new Date(instantMs));
  const read = (type: Intl.DateTimeFormatPartTypes): number =>
    Number(parts.find((part) => part.type === type)?.value);
  return {
    year: read('year'),
    month: read('month'),
    day: read('day'),
    // Some engines emit "24" for midnight even with h23; normalise it.
    hour: read('hour') % HOURS_PER_DAY,
    minute: read('minute'),
    second: read('second'),
  };
}

/** UTC offset in ms at an instant (whole seconds). */
function offsetMs(instantMs: number, timeZone: string): number {
  const wholeSecondMs = Math.floor(instantMs / MS_PER_SECOND) * MS_PER_SECOND;
  const wall = wallPartsAt(wholeSecondMs, timeZone);
  return (
    utcMs(wall.year, wall.month, wall.day, wall.hour, wall.minute, wall.second) - wholeSecondMs
  );
}

export function zonedDateTime(instant: Date, timeZone: string): ZonedDateTime {
  const wall = wallPartsAt(instant.getTime(), timeZone);
  return {
    date: toDateKey(wall.year, wall.month, wall.day),
    minutes: wall.hour * MINUTES_PER_HOUR + wall.minute,
  };
}

/**
 * Two-pass offset resolution: a wall time maps to an instant when the zone's
 * offset in effect at that instant equals the offset used to reach it. An
 * ambiguous wall time (overlap) takes the earlier instant. A non-existent wall
 * time (gap) moves forward to the transition instant, the first existing one.
 */
function wallToInstantMs(wallMs: number, timeZone: string): number {
  const offsetBefore = offsetMs(wallMs - MS_PER_DAY, timeZone);
  const offsetAfter = offsetMs(wallMs + MS_PER_DAY, timeZone);

  const valid: number[] = [];
  for (const offset of new Set([offsetBefore, offsetAfter])) {
    const instant = wallMs - offset;
    if (offsetMs(instant, timeZone) === offset) {
      valid.push(instant);
    }
  }
  if (valid.length > 0) {
    return Math.min(...valid);
  }

  if (offsetAfter <= offsetBefore) {
    return wallMs - offsetBefore;
  }
  // Gap: the transition instant T satisfies low < T <= high, where low has the
  // offset before the gap and high has the offset after it. Binary search, 1 s resolution.
  let low = wallMs - offsetAfter;
  let high = wallMs - offsetBefore;
  while (high - low > MS_PER_SECOND) {
    const step = BISECTION_DIVISOR * MS_PER_SECOND;
    const middle = low + Math.floor((high - low) / step) * MS_PER_SECOND;
    if (offsetMs(middle, timeZone) === offsetAfter) {
      high = middle;
    } else {
      low = middle;
    }
  }
  return high;
}

/** Instant of a wall-clock time on a calendar date. `minutes` is minutes since local midnight. */
export function wallTimeToInstant(date: DateKey, minutes: number, timeZone: string): Date {
  const { year, month, day } = splitDateKey(date);
  return new Date(wallToInstantMs(utcMs(year, month, day) + minutes * MS_PER_MINUTE, timeZone));
}

export function startOfDayInstant(date: DateKey, timeZone: string): Date {
  return wallTimeToInstant(date, 0, timeZone);
}
