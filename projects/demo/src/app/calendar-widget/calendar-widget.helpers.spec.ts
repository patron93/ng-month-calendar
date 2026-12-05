import {
  compareByStartAndTitle,
  dayInfoOf,
  dayOfMonthOf,
  eventDateKey,
  eventsOnDate,
  formatDateKey,
  isListedKind,
  monthKeyOf,
} from './calendar-widget.helpers';
import { CalendarWidgetEvent, CalendarWidgetEventKind } from './calendar-widget.models';

const createEvent = (
  id: string,
  kind: CalendarWidgetEventKind,
  start: string,
  end?: string,
  title = id,
): CalendarWidgetEvent => ({ id, title, start, end, data: { kind } });

describe('calendar widget helpers', () => {
  it('recognises listed kinds only', () => {
    expect(isListedKind(CalendarWidgetEventKind.Holiday)).toBe(true);
    expect(isListedKind(CalendarWidgetEventKind.Vacation)).toBe(false);
    expect(isListedKind(undefined)).toBe(false);
  });

  it('derives flags and dots in event, learning, holiday order', () => {
    const info = dayInfoOf([
      createEvent('h', CalendarWidgetEventKind.Holiday, '2026-12-25'),
      createEvent('e', CalendarWidgetEventKind.Event, '2026-12-25'),
      createEvent('v', CalendarWidgetEventKind.Vacation, '2026-12-24', '2026-12-26'),
    ]);

    expect(info).toEqual({
      isVacation: true,
      isPlanned: false,
      dots: [CalendarWidgetEventKind.Event, CalendarWidgetEventKind.Holiday],
    });
  });

  it('finds events covering a date, with an inclusive end', () => {
    const single = createEvent('s', CalendarWidgetEventKind.Event, '2026-12-10');
    const span = createEvent('p', CalendarWidgetEventKind.Vacation, '2026-12-08', '2026-12-10');
    const events = [single, span];

    expect(eventsOnDate(events, '2026-12-10')).toEqual([single, span]);
    expect(eventsOnDate(events, '2026-12-09')).toEqual([span]);
    expect(eventsOnDate(events, '2026-12-11')).toEqual([]);
  });

  it('reads date parts', () => {
    const event = createEvent('s', CalendarWidgetEventKind.Event, '2026-12-10');

    expect(eventDateKey(event)).toBe('2026-12-10');
    expect(monthKeyOf(new Date(2027, 0, 5))).toBe('2027-01');
    expect(dayOfMonthOf('2026-12-05')).toBe(5);
  });

  it('formats a date key independent of the time zone', () => {
    expect(formatDateKey('2026-12-25', 'en-US', { dateStyle: 'full' }))
      .toBe('Friday, December 25, 2026');
  });

  it('sorts by start, then title', () => {
    const later = createEvent('b', CalendarWidgetEventKind.Event, '2026-12-11', undefined, 'A');
    const earlierB = createEvent('c', CalendarWidgetEventKind.Event, '2026-12-10', undefined, 'B');
    const earlierA = createEvent('d', CalendarWidgetEventKind.Event, '2026-12-10', undefined, 'A');

    expect([later, earlierB, earlierA].sort(compareByStartAndTitle))
      .toEqual([earlierA, earlierB, later]);
  });
});
