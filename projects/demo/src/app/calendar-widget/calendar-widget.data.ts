import { CalendarEvent } from 'ng-month-calendar';
import { addDays, hash, seededRandom } from '../demo-utils';

export type WidgetKind = 'event' | 'learning' | 'holiday' | 'vacation' | 'planned-vacation';

export interface WidgetPayload {
  kind: WidgetKind;
  subtitle?: string;
}

export type WidgetEvent = CalendarEvent<WidgetPayload>;

/** Kinds that show as dots and in the events list. */
export type ListedKind = 'event' | 'learning' | 'holiday';

export const LISTED_KINDS: readonly ListedKind[] = ['event', 'learning', 'holiday'];

export function isListedKind(kind: WidgetKind | undefined): kind is ListedKind {
  return kind === 'event' || kind === 'learning' || kind === 'holiday';
}

/** Fixed-date holidays keyed by `MM-DD`. */
export const HOLIDAYS: Readonly<Record<string, string>> = {
  '01-01': "New Year's Day",
  '03-08': "Women's Day",
  '05-01': 'Labour Day',
  '08-24': 'Independence Day',
  '12-24': 'Christmas Eve',
  '12-25': 'Christmas Day',
  '12-31': "New Year's Eve",
};

export const COMPANY_TITLES: readonly string[] = [
  'Year-End Town Hall',
  'Quarterly All-Hands',
  'Team Building Day',
  'Product Demo Day',
  'Company Retrospective',
  'Open Door Meetup',
  'Hackathon Kick-off',
  'Wellness Hour',
];

export const LEARNING_TITLES: readonly string[] = [
  'Onboarding: Product Basics',
  'Leadership Essentials Workshop',
  'Feedback Skills for Managers',
  'Security Awareness Training',
  'Effective Communication',
  'Time Management Masterclass',
  'Intro to Data Literacy',
];

const LEARNING_FORMATS: readonly string[] = ['Online', 'Office', 'Hybrid'];
const COMPANY_PLACES: readonly string[] = ['Ukraine', 'Poland', 'Remote'];

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** Monday = 1 … Sunday = 7. */
function isoWeekday(key: string): number {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay() || 7;
}

/** `YYYY-MM` keys of every month touched by the inclusive range. */
export function monthKeysInRange(start: string, end: string): string[] {
  const keys: string[] = [];
  let [year, month] = start.split('-').map(Number);
  const [endYear, endMonth] = end.split('-').map(Number);
  while (year < endYear || (year === endYear && month <= endMonth)) {
    keys.push(`${year}-${pad(month)}`);
    month++;
    if (month > 12) {
      month = 1;
      year++;
    }
  }
  return keys;
}

/** Holidays on fixed dates for every day of the inclusive range. */
export function holidaysInRange(start: string, end: string): WidgetEvent[] {
  const events: WidgetEvent[] = [];
  for (let day = start; day <= end; day = addDays(day, 1)) {
    const title = HOLIDAYS[day.slice(5)];
    if (title) {
      events.push({ id: `holiday-${day}`, title, start: day, data: { kind: 'holiday', subtitle: 'Holiday' } });
    }
  }
  return events;
}

function randomWeekday(random: () => number, year: number, month: number): string {
  const total = daysInMonth(year, month);
  for (;;) {
    const key = `${year}-${pad(month)}-${pad(1 + Math.floor(random() * total))}`;
    if (isoWeekday(key) <= 5) {
      return key;
    }
  }
}

function pick<T>(random: () => number, items: readonly T[]): T {
  return items[Math.floor(random() * items.length)];
}

/** Company, L&D and vacation events of one `YYYY-MM` month; deterministic per month. */
export function monthEvents(monthKey: string): WidgetEvent[] {
  const [year, month] = monthKey.split('-').map(Number);
  const random = seededRandom(hash(monthKey));
  const events: WidgetEvent[] = [];

  const eventCount = 4 + Math.floor(random() * 4);
  for (let i = 0; i < eventCount; i++) {
    const day = randomWeekday(random, year, month);
    events.push({
      id: `event-${monthKey}-${i}`,
      title: pick(random, COMPANY_TITLES),
      start: day,
      data: { kind: 'event', subtitle: `Event | ${pick(random, COMPANY_PLACES)}` },
    });
  }

  const learningCount = 3 + Math.floor(random() * 3);
  for (let i = 0; i < learningCount; i++) {
    const day = randomWeekday(random, year, month);
    events.push({
      id: `learning-${monthKey}-${i}`,
      title: pick(random, LEARNING_TITLES),
      start: day,
      data: { kind: 'learning', subtitle: `L&D Event | ${pick(random, LEARNING_FORMATS)}` },
    });
  }

  // Approved vacation: Monday of the 2nd week, 3-5 weekdays. All-day `end` is inclusive.
  const vacationStart = mondayFrom(year, month, 8);
  const vacationLength = 3 + Math.floor(random() * 3);
  events.push({
    id: `vacation-${monthKey}`,
    title: 'Vacation',
    start: vacationStart,
    end: addDays(vacationStart, vacationLength - 1),
    data: { kind: 'vacation' },
  });

  // Planned vacation: from the last full week (Monday 22-28), 2-3 days; never meets the approved one.
  const plannedStart = addDays(mondayFrom(year, month, 22), 1 + Math.floor(random() * 2));
  const plannedLength = 2 + Math.floor(random() * 2);
  events.push({
    id: `planned-vacation-${monthKey}`,
    title: 'Planned vacation',
    start: plannedStart,
    end: addDays(plannedStart, plannedLength - 1),
    data: { kind: 'planned-vacation' },
  });

  return events;
}

/** First Monday on or after the given day of the month. */
function mondayFrom(year: number, month: number, fromDay: number): string {
  const key = `${year}-${pad(month)}-${pad(fromDay)}`;
  return addDays(key, (8 - isoWeekday(key)) % 7);
}

/** All widget events for a visible range (`YYYY-MM-DD` keys, inclusive); the same range yields the same events. */
export function generateWidgetEvents(start: string, end: string): WidgetEvent[] {
  const events = monthKeysInRange(start, end).flatMap(monthEvents);
  return [...events, ...holidaysInRange(start, end)];
}
