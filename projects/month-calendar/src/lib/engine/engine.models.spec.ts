import {
  DayOfWeek,
  EventPosition,
  InvalidReason,
  KeyboardKey,
  MultiDayMode,
  OverflowMode,
  WeeksMode,
} from './engine.models';

describe('engine enums', () => {
  it('numbers DayOfWeek from Sunday = 0', () => {
    expect(DayOfWeek.Sunday).toBe(0);
    expect(DayOfWeek.Monday).toBe(1);
    expect(DayOfWeek.Tuesday).toBe(2);
    expect(DayOfWeek.Wednesday).toBe(3);
    expect(DayOfWeek.Thursday).toBe(4);
    expect(DayOfWeek.Friday).toBe(5);
    expect(DayOfWeek.Saturday).toBe(6);
  });

  it('has the WeeksMode values', () => {
    expect({ ...WeeksMode }).toEqual({ Fixed: 'fixed', Auto: 'auto' });
  });

  it('has the MultiDayMode values', () => {
    expect({ ...MultiDayMode }).toEqual({ Span: 'span', Repeat: 'repeat' });
  });

  it('has the OverflowMode values', () => {
    expect({ ...OverflowMode }).toEqual({ More: 'more', Scroll: 'scroll', Expand: 'expand' });
  });

  it('has the EventPosition values', () => {
    expect({ ...EventPosition }).toEqual({
      Single: 'single',
      Start: 'start',
      Middle: 'middle',
      End: 'end',
    });
  });

  it('has the InvalidReason values', () => {
    expect({ ...InvalidReason }).toEqual({
      UnparseableDate: 'unparseable-date',
      EndBeforeStart: 'end-before-start',
    });
  });

  it('has the KeyboardKey values', () => {
    expect({ ...KeyboardKey }).toEqual({
      ArrowLeft: 'ArrowLeft',
      ArrowRight: 'ArrowRight',
      ArrowUp: 'ArrowUp',
      ArrowDown: 'ArrowDown',
      Home: 'Home',
      End: 'End',
      PageUp: 'PageUp',
      PageDown: 'PageDown',
      Enter: 'Enter',
      Space: ' ',
    });
  });
});
