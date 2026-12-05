import { WeeksMode } from './engine.models';
import { buildMonthGrid } from './grid.helpers';
import { createVisibleRange } from './range.helpers';

describe('range', () => {
  it('covers the whole rendered grid including adjacent-month days', () => {
    const grid = buildMonthGrid({
      viewDate: new Date('2027-01-15T12:00:00Z'),
      timeZone: 'UTC',
      firstDayOfWeek: 1,
      weeks: WeeksMode.Fixed,
      weekend: [6, 0],
      now: new Date('2027-01-15T12:00:00Z'),
    });

    expect(grid.range.start).toBe('2026-12-28');
    expect(grid.range.end).toBe('2027-02-07');
    expect(grid.range.startInstant.toISOString()).toBe('2026-12-28T00:00:00.000Z');
    expect(grid.range.endInstantExclusive.toISOString()).toBe('2027-02-08T00:00:00.000Z');
  });

  it('converts range bounds to instants in the time zone', () => {
    const range = createVisibleRange('2026-12-28', '2027-02-07', 'Europe/Warsaw');

    expect(range.startInstant.toISOString()).toBe('2026-12-27T23:00:00.000Z');
    expect(range.endInstantExclusive.toISOString()).toBe('2027-02-07T23:00:00.000Z');
    expect(range.start).toBe('2026-12-28');
    expect(range.end).toBe('2027-02-07');
  });
});
