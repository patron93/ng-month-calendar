/** Keyboard types of the keyboard folder. */
import type { DayOfWeek } from '../date-time';

/** Keyboard keys the calendar handles. */
export enum KeyboardKey {
  ArrowLeft = 'ArrowLeft',
  ArrowRight = 'ArrowRight',
  ArrowUp = 'ArrowUp',
  ArrowDown = 'ArrowDown',
  Home = 'Home',
  End = 'End',
  PageUp = 'PageUp',
  PageDown = 'PageDown',
  Enter = 'Enter',
  Space = ' ',
}

export interface FocusTargetOptions {
  firstDayOfWeek: DayOfWeek;
  /** Left/Right swap meaning when the calendar is laid out right-to-left. */
  isRtl: boolean;
}
