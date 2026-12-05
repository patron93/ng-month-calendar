import {
  generateCalendarWidgetEvents,
  holidaysInRange,
  monthEvents,
  monthKeysInRange,
} from './calendar-widget.mocks';
import { CalendarWidgetEventKind } from '../calendar-widget.models';

describe('calendar widget mocks', () => {
  it('is deterministic for the same range', () => {
    expect(generateCalendarWidgetEvents('2026-11-30', '2027-01-10'))
      .toEqual(generateCalendarWidgetEvents('2026-11-30', '2027-01-10'));
  });

  it('places holidays on fixed dates', () => {
    const events = generateCalendarWidgetEvents('2026-11-30', '2027-01-10');
    const holidays = events
      .filter(event => event.data?.kind === CalendarWidgetEventKind.Holiday)
      .map(event => event.start);

    expect(holidays).toContain('2026-12-25');
    expect(holidays).toContain('2027-01-01');
    expect(holidaysInRange('2026-12-26', '2026-12-30')).toEqual([]);
  });

  it('lists every month touched by a range', () => {
    expect(monthKeysInRange('2026-11-30', '2027-01-10')).toEqual(['2026-11', '2026-12', '2027-01']);
  });

  it('generates company, L&D and non-overlapping vacation events per month', () => {
    const events = monthEvents('2026-12');
    const count = (kind: CalendarWidgetEventKind): number =>
      events.filter(event => event.data?.kind === kind).length;

    expect(count(CalendarWidgetEventKind.Event)).toBeGreaterThanOrEqual(4);
    expect(count(CalendarWidgetEventKind.Event)).toBeLessThanOrEqual(7);
    expect(count(CalendarWidgetEventKind.Learning)).toBeGreaterThanOrEqual(3);
    expect(count(CalendarWidgetEventKind.Learning)).toBeLessThanOrEqual(5);

    const vacation = events.find(event => event.data?.kind === CalendarWidgetEventKind.Vacation);
    const planned = events
      .find(event => event.data?.kind === CalendarWidgetEventKind.PlannedVacation);

    expect(vacation?.end && String(vacation.end) < String(planned?.start)).toBe(true);
  });
});
