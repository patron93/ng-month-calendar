import { generateWidgetEvents, holidaysInRange, monthEvents } from './calendar-widget.data';

describe('calendar widget data', () => {
  it('is deterministic for the same range', () => {
    expect(generateWidgetEvents('2026-11-30', '2027-01-10')).toEqual(generateWidgetEvents('2026-11-30', '2027-01-10'));
  });

  it('places holidays on fixed dates', () => {
    const events = generateWidgetEvents('2026-11-30', '2027-01-10');
    const holidays = events.filter((event) => event.data?.kind === 'holiday').map((event) => event.start);
    expect(holidays).toContain('2026-12-25');
    expect(holidays).toContain('2027-01-01');
    expect(holidaysInRange('2026-12-26', '2026-12-30')).toEqual([]);
  });

  it('generates company, L&D and non-overlapping vacation events per month', () => {
    const events = monthEvents('2026-12');
    const count = (kind: string): number => events.filter((event) => event.data?.kind === kind).length;
    expect(count('event')).toBeGreaterThanOrEqual(4);
    expect(count('event')).toBeLessThanOrEqual(7);
    expect(count('learning')).toBeGreaterThanOrEqual(3);
    expect(count('learning')).toBeLessThanOrEqual(5);
    const vacation = events.find((event) => event.data?.kind === 'vacation');
    const planned = events.find((event) => event.data?.kind === 'planned-vacation');
    expect(vacation?.end && String(vacation.end) < String(planned?.start)).toBe(true);
  });
});
