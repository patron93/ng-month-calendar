import { addDays } from 'ng-month-calendar';

import { hash, seededRandom } from '../../demo-utils';
import { CalendarWidgetEvent, CalendarWidgetEventKind } from '../calendar-widget.models';

/** Fixed-date holidays keyed by `MM-DD`. */
export const HOLIDAYS: Readonly<Record<string, string>> = {
  '01-01': 'New Year\'s Day',
  '03-08': 'Women\'s Day',
  '05-01': 'Labour Day',
  '08-24': 'Independence Day',
  '12-24': 'Christmas Eve',
  '12-25': 'Christmas Day',
  '12-31': 'New Year\'s Eve',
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

const HOLIDAY_SUBTITLE = 'Holiday';
const VACATION_TITLE = 'Vacation';
const PLANNED_VACATION_TITLE = 'Planned vacation';

const MONTHS_IN_YEAR = 12;
const MONDAY = 1;
const SUNDAY = 7;
const LAST_WEEKDAY = 5;
const DAYS_IN_WEEK = 7;
const DATE_PART_LENGTH = 2;
/** Offset of `MM-DD` inside a `YYYY-MM-DD` key. */
const HOLIDAY_KEY_START = 5;

const COMPANY_EVENTS_MIN = 4;
const COMPANY_EVENTS_SPREAD = 4;
const LEARNING_EVENTS_MIN = 3;
const LEARNING_EVENTS_SPREAD = 3;

/** Approved vacation: Monday on or after the 8th, 3-5 weekdays. */
const VACATION_FROM_DAY = 8;
const VACATION_LENGTH_MIN = 3;
const VACATION_LENGTH_SPREAD = 3;

/** Planned vacation: from the last full week (Monday on or after the 22nd), 2-3 days. */
const PLANNED_FROM_DAY = 22;
const PLANNED_OFFSET_MIN = 1;
const PLANNED_OFFSET_SPREAD = 2;
const PLANNED_LENGTH_MIN = 2;
const PLANNED_LENGTH_SPREAD = 2;

function pad(value: number): string {
  return String(value).padStart(DATE_PART_LENGTH, '0');
}

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** Monday = 1 … Sunday = 7. */
function isoWeekday(key: string): number {
  const [year, month, day] = key.split('-').map(Number);

  return new Date(Date.UTC(year, month - 1, day)).getUTCDay() || SUNDAY;
}

/** First Monday on or after the given day of the month. */
function mondayFrom(year: number, month: number, fromDay: number): string {
  const key = `${year}-${pad(month)}-${pad(fromDay)}`;

  return addDays(key, (DAYS_IN_WEEK + MONDAY - isoWeekday(key)) % DAYS_IN_WEEK);
}

function randomWeekday(random: () => number, year: number, month: number): string {
  const total = daysInMonth(year, month);

  for (;;) {
    const key = `${year}-${pad(month)}-${pad(1 + Math.floor(random() * total))}`;

    if (isoWeekday(key) <= LAST_WEEKDAY) {
      return key;
    }
  }
}

function pick<T>(random: () => number, items: readonly T[]): T {
  return items[Math.floor(random() * items.length)];
}

/** `YYYY-MM` keys of every month touched by the inclusive range. */
export function monthKeysInRange(start: string, end: string): string[] {
  const keys: string[] = [];
  let [year, month] = start.split('-').map(Number);
  const [endYear, endMonth] = end.split('-').map(Number);

  while (year < endYear || (year === endYear && month <= endMonth)) {
    keys.push(`${year}-${pad(month)}`);
    month++;

    if (month > MONTHS_IN_YEAR) {
      month = 1;
      year++;
    }
  }

  return keys;
}

/** Holidays on fixed dates for every day of the inclusive range. */
export function holidaysInRange(start: string, end: string): CalendarWidgetEvent[] {
  const events: CalendarWidgetEvent[] = [];

  for (let day = start; day <= end; day = addDays(day, 1)) {
    const title = HOLIDAYS[day.slice(HOLIDAY_KEY_START)];

    if (title) {
      events.push({
        id: `holiday-${day}`,
        title,
        start: day,
        data: { kind: CalendarWidgetEventKind.Holiday, subtitle: HOLIDAY_SUBTITLE },
      });
    }
  }

  return events;
}

/** Company, L&D and vacation events of one `YYYY-MM` month; deterministic per month. */
export function monthEvents(monthKey: string): CalendarWidgetEvent[] {
  const [year, month] = monthKey.split('-').map(Number);
  const random = seededRandom(hash(monthKey));
  const events: CalendarWidgetEvent[] = [];

  const eventCount = COMPANY_EVENTS_MIN + Math.floor(random() * COMPANY_EVENTS_SPREAD);

  for (let i = 0; i < eventCount; i++) {
    const day = randomWeekday(random, year, month);

    events.push({
      id: `event-${monthKey}-${i}`,
      title: pick(random, COMPANY_TITLES),
      start: day,
      data: {
        kind: CalendarWidgetEventKind.Event,
        subtitle: `Event | ${pick(random, COMPANY_PLACES)}`,
      },
    });
  }

  const learningCount = LEARNING_EVENTS_MIN + Math.floor(random() * LEARNING_EVENTS_SPREAD);

  for (let i = 0; i < learningCount; i++) {
    const day = randomWeekday(random, year, month);

    events.push({
      id: `learning-${monthKey}-${i}`,
      title: pick(random, LEARNING_TITLES),
      start: day,
      data: {
        kind: CalendarWidgetEventKind.Learning,
        subtitle: `L&D Event | ${pick(random, LEARNING_FORMATS)}`,
      },
    });
  }

  // All-day `end` is inclusive.
  const vacationStart = mondayFrom(year, month, VACATION_FROM_DAY);
  const vacationLength = VACATION_LENGTH_MIN + Math.floor(random() * VACATION_LENGTH_SPREAD);

  events.push({
    id: `vacation-${monthKey}`,
    title: VACATION_TITLE,
    start: vacationStart,
    end: addDays(vacationStart, vacationLength - 1),
    data: { kind: CalendarWidgetEventKind.Vacation },
  });

  // Never meets the approved vacation.
  const plannedStart = addDays(
    mondayFrom(year, month, PLANNED_FROM_DAY),
    PLANNED_OFFSET_MIN + Math.floor(random() * PLANNED_OFFSET_SPREAD),
  );
  const plannedLength = PLANNED_LENGTH_MIN + Math.floor(random() * PLANNED_LENGTH_SPREAD);

  events.push({
    id: `planned-vacation-${monthKey}`,
    title: PLANNED_VACATION_TITLE,
    start: plannedStart,
    end: addDays(plannedStart, plannedLength - 1),
    data: { kind: CalendarWidgetEventKind.PlannedVacation },
  });

  return events;
}

/** All widget events for a visible range (`YYYY-MM-DD`, inclusive); same range, same events. */
export function generateCalendarWidgetEvents(start: string, end: string): CalendarWidgetEvent[] {
  const events = monthKeysInRange(start, end).flatMap(monthEvents);

  return [...events, ...holidaysInRange(start, end)];
}
