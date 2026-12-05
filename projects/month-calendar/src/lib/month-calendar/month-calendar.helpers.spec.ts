import { isSameMonth, toClassList } from './month-calendar.helpers';

describe('isSameMonth', () => {
  it('is true for two dates in the same month', () => {
    expect(isSameMonth('2026-12-01', '2026-12-31')).toBe(true);
  });

  it('is false for the same month of another year', () => {
    expect(isSameMonth('2026-12-05', '2025-12-05')).toBe(false);
  });

  it('is false for another month of the same year', () => {
    expect(isSameMonth('2026-12-05', '2026-11-05')).toBe(false);
  });
});

describe('toClassList', () => {
  it.each([
    ['null', null],
    ['undefined', undefined],
    ['an empty string', ''],
  ])('returns no class names for %s', (_label, value) => {
    expect(toClassList(value)).toEqual([]);
  });

  it('wraps a single class name in a list', () => {
    expect(toClassList('holiday')).toEqual(['holiday']);
  });

  it('returns the class names of an array unchanged', () => {
    expect(toClassList(['vip', 'custom'])).toEqual(['vip', 'custom']);
  });

  it('returns no class names for an empty array', () => {
    expect(toClassList([])).toEqual([]);
  });
});
