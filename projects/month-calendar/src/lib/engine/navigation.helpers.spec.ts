import { navigateMonth, todayDate } from './navigation.helpers';
import { startOfDayInstant, zonedDateTime } from './time-zone.helpers';

describe('navigation', () => {
  const warsaw = 'Europe/Warsaw';

  it('moves to the next month and clamps the day', () => {
    const viewDate = startOfDayInstant('2027-01-31', warsaw);
    const next = navigateMonth(viewDate, 1, warsaw);

    expect(zonedDateTime(next, warsaw).date).toBe('2027-02-28');
    expect(next.toISOString()).toBe('2027-02-27T23:00:00.000Z');
  });

  it('moves to the previous month', () => {
    const viewDate = startOfDayInstant('2027-01-31', warsaw);
    const previous = navigateMonth(viewDate, -1, warsaw);

    expect(zonedDateTime(previous, warsaw).date).toBe('2026-12-31');
  });

  it('reads the current month in the given time zone, not in UTC', () => {
    // 2027-01-01 00:30 in Warsaw is still 2026-12-31 in UTC.
    const viewDate = new Date('2027-01-01T00:30:00+01:00');

    expect(zonedDateTime(navigateMonth(viewDate, 1, warsaw), warsaw).date).toBe('2027-02-01');
    expect(zonedDateTime(navigateMonth(viewDate, 1, 'UTC'), 'UTC').date).toBe('2027-01-31');
  });

  it('returns today as a calendar date in the given time zone', () => {
    const now = new Date('2026-12-04T23:30:00Z');

    expect(todayDate(now, warsaw)).toBe('2026-12-05');
    expect(todayDate(now, 'UTC')).toBe('2026-12-04');
  });
});
