import { DATE_KEY_LENGTH, DOT_ORDER, MONTH_KEY_LENGTH } from './calendar-widget.constants';
import {
  CalendarWidgetDayInfo,
  CalendarWidgetEvent,
  CalendarWidgetEventKind,
  CalendarWidgetListedKind,
} from './calendar-widget.models';

const MONTHS_IN_YEAR_OFFSET = 1;
const MONTH_PART_LENGTH = 2;

export function isListedKind(
  kind: CalendarWidgetEventKind | undefined,
): kind is CalendarWidgetListedKind {
  return DOT_ORDER.some(listedKind => listedKind === kind);
}

/** Which flags and marker dots a day shows, from the events covering it. */
export function dayInfoOf(events: readonly CalendarWidgetEvent[]): CalendarWidgetDayInfo {
  const kinds = new Set(events.map(event => event.data?.kind));

  return {
    isVacation: kinds.has(CalendarWidgetEventKind.Vacation),
    isPlanned: kinds.has(CalendarWidgetEventKind.PlannedVacation),
    dots: DOT_ORDER.filter(kind => kinds.has(kind)),
  };
}

/** `YYYY-MM-DD` key of the day an event starts on. */
export function eventDateKey(event: CalendarWidgetEvent): string {
  return String(event.start).slice(0, DATE_KEY_LENGTH);
}

/** `YYYY-MM` key of the month an event starts in. */
export function eventMonthKey(event: CalendarWidgetEvent): string {
  return String(event.start).slice(0, MONTH_KEY_LENGTH);
}

/** Events whose all-day span covers the date key. */
export function eventsOnDate(
  events: readonly CalendarWidgetEvent[],
  date: string,
): CalendarWidgetEvent[] {
  return events.filter(event => {
    const start = eventDateKey(event);
    const end = event.end ? String(event.end).slice(0, DATE_KEY_LENGTH) : start;

    return start <= date && date <= end;
  });
}

/** `YYYY-MM` key of a local date. */
export function monthKeyOf(date: Date): string {
  const month = String(date.getMonth() + MONTHS_IN_YEAR_OFFSET).padStart(MONTH_PART_LENGTH, '0');

  return `${date.getFullYear()}-${month}`;
}

export function compareByStartAndTitle(a: CalendarWidgetEvent, b: CalendarWidgetEvent): number {
  return String(a.start).localeCompare(String(b.start)) || a.title.localeCompare(b.title);
}

export function compareByTitle(a: CalendarWidgetEvent, b: CalendarWidgetEvent): number {
  return a.title.localeCompare(b.title);
}

/** Formats a `YYYY-MM-DD` key; UTC keeps the day stable in any time zone. */
export function formatDateKey(
  date: string,
  locale: string,
  options: Intl.DateTimeFormatOptions,
): string {
  return new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' })
    .format(new Date(`${date}T00:00:00Z`));
}

/** Day of the month of a `YYYY-MM-DD` key. */
export function dayOfMonthOf(date: string): number {
  return Number(date.split('-')[2]);
}
