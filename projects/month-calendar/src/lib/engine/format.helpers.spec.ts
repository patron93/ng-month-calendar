import {
  formatDayLabelDate,
  formatMonthTitle,
  formatTimeLabel,
  weekdayNames,
} from './format.helpers';

describe('format', () => {
  it('formats the month title in the locale', () => {
    expect(formatMonthTitle(2026, 12, 'en-US')).toBe('December 2026');
    expect(formatMonthTitle(2027, 1, 'en-US', 'Europe/Warsaw')).toBe('January 2027');
  });

  it('returns seven weekday names in display order', () => {
    const sundayFirst = weekdayNames('en-US', 0);
    expect(sundayFirst).toHaveLength(7);
    expect(sundayFirst.map((day) => day.dayOfWeek)).toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect(sundayFirst[0]).toEqual({ dayOfWeek: 0, narrow: 'S', short: 'Sun', long: 'Sunday' });

    const mondayFirst = weekdayNames('en-US', 1);
    expect(mondayFirst.map((day) => day.dayOfWeek)).toEqual([1, 2, 3, 4, 5, 6, 0]);
    expect(mondayFirst[0].short).toBe('Mon');
    expect(mondayFirst[6].long).toBe('Sunday');
  });

  it('localizes weekday names', () => {
    const ru = weekdayNames('ru', 1);
    expect(ru[0].long).toBe('понедельник');
  });

  it('formats time of day per locale', () => {
    expect(formatTimeLabel(570, 'pl')).toBe('9:30');
    expect(formatTimeLabel(1410, 'pl')).toBe('23:30');
    expect(formatTimeLabel(570, 'en-US')).toMatch(/^9:30\sAM$/);
  });

  it('formats a long day label', () => {
    expect(formatDayLabelDate('2026-12-10', 'en-US')).toBe('December 10, 2026');
  });
});
