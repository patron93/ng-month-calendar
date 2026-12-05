import { toClassList } from './month-calendar.helpers';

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
