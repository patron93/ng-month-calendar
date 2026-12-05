import { focusTarget } from './keyboard.helpers';
import { KeyboardKey } from './keyboard.models';

// 2026-12-02 is a Wednesday; with firstDayOfWeek 1 (Monday) it sits in column 2.
const WED = '2026-12-02';
const MON_FIRST = { firstDayOfWeek: 1 as const, isRtl: false };

describe('focusTarget', () => {
  it('moves one day left and right in LTR', () => {
    expect(focusTarget(KeyboardKey.ArrowLeft, WED, MON_FIRST)).toBe('2026-12-01');
    expect(focusTarget(KeyboardKey.ArrowRight, WED, MON_FIRST)).toBe('2026-12-03');
  });

  it('moves one week up and down', () => {
    expect(focusTarget(KeyboardKey.ArrowUp, WED, MON_FIRST)).toBe('2026-11-25');
    expect(focusTarget(KeyboardKey.ArrowDown, WED, MON_FIRST)).toBe('2026-12-09');
  });

  it('moves to the first and last column of the week for Monday-first weeks', () => {
    expect(focusTarget(KeyboardKey.Home, WED, MON_FIRST)).toBe('2026-11-30');
    expect(focusTarget(KeyboardKey.End, WED, MON_FIRST)).toBe('2026-12-06');
  });

  it('moves to the first and last column of the week for Sunday-first weeks', () => {
    const sundayFirst = { firstDayOfWeek: 0 as const, isRtl: false };
    expect(focusTarget(KeyboardKey.Home, WED, sundayFirst)).toBe('2026-11-29');
    expect(focusTarget(KeyboardKey.End, WED, sundayFirst)).toBe('2026-12-05');
  });

  it('keeps Home and End on the same day when the date is already the first or last column', () => {
    expect(focusTarget(KeyboardKey.Home, '2026-11-30', MON_FIRST)).toBe('2026-11-30');
    expect(focusTarget(KeyboardKey.End, '2026-12-06', MON_FIRST)).toBe('2026-12-06');
  });

  it('moves one calendar month back and forward with PageUp and PageDown', () => {
    expect(focusTarget(KeyboardKey.PageUp, '2027-03-15', MON_FIRST)).toBe('2027-02-15');
    expect(focusTarget(KeyboardKey.PageDown, '2027-03-15', MON_FIRST)).toBe('2027-04-15');
  });

  it('clamps the day of month on PageDown (2027-01-31 → 2027-02-28)', () => {
    expect(focusTarget(KeyboardKey.PageDown, '2027-01-31', MON_FIRST)).toBe('2027-02-28');
  });

  it('clamps the day of month on PageUp into a shorter month', () => {
    expect(focusTarget(KeyboardKey.PageUp, '2027-03-31', MON_FIRST)).toBe('2027-02-28');
  });

  it('crosses year boundaries', () => {
    expect(focusTarget(KeyboardKey.ArrowRight, '2026-12-31', MON_FIRST)).toBe('2027-01-01');
    expect(focusTarget(KeyboardKey.PageDown, '2026-12-10', MON_FIRST)).toBe('2027-01-10');
    expect(focusTarget(KeyboardKey.PageUp, '2027-01-10', MON_FIRST)).toBe('2026-12-10');
  });

  it('swaps Left and Right when right-to-left is set', () => {
    const isRtl = { firstDayOfWeek: 1 as const, isRtl: true };
    expect(focusTarget(KeyboardKey.ArrowLeft, WED, isRtl)).toBe('2026-12-03');
    expect(focusTarget(KeyboardKey.ArrowRight, WED, isRtl)).toBe('2026-12-01');
  });

  it('does not swap Up, Down, Home, End, PageUp or PageDown when right-to-left is set', () => {
    const isRtl = { firstDayOfWeek: 1 as const, isRtl: true };
    expect(focusTarget(KeyboardKey.ArrowUp, WED, isRtl)).toBe('2026-11-25');
    expect(focusTarget(KeyboardKey.ArrowDown, WED, isRtl)).toBe('2026-12-09');
    expect(focusTarget(KeyboardKey.Home, WED, isRtl)).toBe('2026-11-30');
    expect(focusTarget(KeyboardKey.End, WED, isRtl)).toBe('2026-12-06');
    expect(focusTarget(KeyboardKey.PageUp, WED, isRtl)).toBe('2026-11-02');
    expect(focusTarget(KeyboardKey.PageDown, WED, isRtl)).toBe('2027-01-02');
  });

  it('returns null for keys that are not navigation keys', () => {
    for (const key of [KeyboardKey.Enter, KeyboardKey.Space, 'Tab', 'a', 'Escape', 'PageDownX']) {
      expect(focusTarget(key, WED, MON_FIRST)).toBeNull();
    }
  });
});
