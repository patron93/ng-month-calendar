import { DateKey, splitDateKey, toDateKey, utcMs } from './dates';

const MS_PER_DAY = 86_400_000;

export interface ZonedDateTime {
  date: DateKey;
  /** Minutes since local midnight (seconds are truncated). */
  minutes: number;
}

interface WallParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

const formatters = new Map<string, Intl.DateTimeFormat>();

/** Explicit zone, or the browser's zone when omitted. */
export function resolveTimeZone(timeZone?: string): string {
  return timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
}

function formatterFor(timeZone: string): Intl.DateTimeFormat {
  let formatter = formatters.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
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
    hour: read('hour') % 24,
    minute: read('minute'),
    second: read('second'),
  };
}

/** UTC offset in ms at an instant (whole seconds). */
function offsetMs(instantMs: number, timeZone: string): number {
  const wholeSecondMs = Math.floor(instantMs / 1000) * 1000;
  const wall = wallPartsAt(wholeSecondMs, timeZone);
  return utcMs(wall.year, wall.month, wall.day, wall.hour, wall.minute, wall.second) - wholeSecondMs;
}

export function zonedDateTime(instant: Date, timeZone: string): ZonedDateTime {
  const wall = wallPartsAt(instant.getTime(), timeZone);
  return {
    date: toDateKey(wall.year, wall.month, wall.day),
    minutes: wall.hour * 60 + wall.minute,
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
  // Gap: the transition instant T satisfies lo < T <= hi, where lo has the
  // offset before the gap and hi has the offset after it. Binary search, 1 s resolution.
  let lo = wallMs - offsetAfter;
  let hi = wallMs - offsetBefore;
  while (hi - lo > 1000) {
    const mid = lo + Math.floor((hi - lo) / 2000) * 1000;
    if (offsetMs(mid, timeZone) === offsetAfter) {
      hi = mid;
    } else {
      lo = mid;
    }
  }
  return hi;
}

/** Instant of a wall-clock time on a calendar date. `minutes` is minutes since local midnight. */
export function wallTimeToInstant(date: DateKey, minutes: number, timeZone: string): Date {
  const { year, month, day } = splitDateKey(date);
  return new Date(wallToInstantMs(utcMs(year, month, day) + minutes * 60_000, timeZone));
}

export function startOfDayInstant(date: DateKey, timeZone: string): Date {
  return wallTimeToInstant(date, 0, timeZone);
}
