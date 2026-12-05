import {
  addDays,
  addMonthsClamped,
  compareDateKeys,
  dayOfWeek,
  daysInMonth,
  fromEpochDay,
  parseDateKey,
  toEpochDay,
} from './dates.helpers';

describe('dates', () => {
  it('round-trips epoch days', () => {
    expect(toEpochDay('1970-01-01')).toBe(0);
    expect(fromEpochDay(0)).toBe('1970-01-01');
    expect(fromEpochDay(toEpochDay('2026-12-31'))).toBe('2026-12-31');
  });

  it('adds days across month and year boundaries', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2027-01-01', -1)).toBe('2026-12-31');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
  });

  it('returns the day of week with 0 = Sunday', () => {
    expect(dayOfWeek('2026-12-06')).toBe(0);
    expect(dayOfWeek('2026-12-07')).toBe(1);
    expect(dayOfWeek('2026-12-04')).toBe(5);
  });

  it('returns the length of each month, including leap years', () => {
    expect(daysInMonth(2027, 2)).toBe(28);
    expect(daysInMonth(2028, 2)).toBe(29);
    expect(daysInMonth(2026, 12)).toBe(31);
    expect(daysInMonth(2026, 4)).toBe(30);
  });

  it('clamps the day when adding months', () => {
    expect(addMonthsClamped('2027-01-31', 1)).toBe('2027-02-28');
    expect(addMonthsClamped('2027-01-31', -1)).toBe('2026-12-31');
    expect(addMonthsClamped('2028-01-31', 1)).toBe('2028-02-29');
    expect(addMonthsClamped('2026-12-15', 13)).toBe('2028-01-15');
    expect(addMonthsClamped('2026-12-15', -12)).toBe('2025-12-15');
  });

  it('compares date keys chronologically', () => {
    expect(compareDateKeys('2026-12-01', '2027-01-01')).toBe(-1);
    expect(compareDateKeys('2027-01-01', '2026-12-01')).toBe(1);
    expect(compareDateKeys('2026-12-01', '2026-12-01')).toBe(0);
  });

  it('parses strict YYYY-MM-DD keys and rejects everything else', () => {
    expect(parseDateKey('2026-12-04')).toEqual({ year: 2026, month: 12, day: 4 });
    expect(parseDateKey('2028-02-29')).toEqual({ year: 2028, month: 2, day: 29 });
    expect(parseDateKey('2026-02-29')).toBeNull();
    expect(parseDateKey('2026-02-30')).toBeNull();
    expect(parseDateKey('2026-13-01')).toBeNull();
    expect(parseDateKey('2026-00-10')).toBeNull();
    expect(parseDateKey('2026-1-04')).toBeNull();
    expect(parseDateKey('2026-12-04T10:00')).toBeNull();
    expect(parseDateKey('not a date')).toBeNull();
  });
});
