import { DayOfWeek } from './date-time.models';

describe('date-time enums', () => {
  it('numbers DayOfWeek from Sunday = 0', () => {
    expect(DayOfWeek.Sunday).toBe(0);
    expect(DayOfWeek.Monday).toBe(1);
    expect(DayOfWeek.Tuesday).toBe(2);
    expect(DayOfWeek.Wednesday).toBe(3);
    expect(DayOfWeek.Thursday).toBe(4);
    expect(DayOfWeek.Friday).toBe(5);
    expect(DayOfWeek.Saturday).toBe(6);
  });
});
