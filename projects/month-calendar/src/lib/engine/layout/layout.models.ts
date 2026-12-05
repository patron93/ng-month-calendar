/** Layout and view types of the layout folder. */
import type { DateKey, DayOfWeek } from '../date-time';
import type { CalendarEvent, InvalidEvent } from '../events';
import type { CalendarDay, CalendarWeek, MonthGrid, VisibleRange, WeeksMode } from '../grid';

/** How a multi-day event is drawn in a week row. */
export enum MultiDayMode {
  /** One bar per event segment, clipped to the week. */
  Span = 'span',
  /** One placement per covered day. */
  Repeat = 'repeat',
}

/** How events beyond the visible lanes of a day are shown. */
export enum OverflowMode {
  /** Show lanes below `maxVisible`; the rest is counted as hidden. */
  More = 'more',
  /** Show every event; the day cell scrolls. */
  Scroll = 'scroll',
  /** Show every event; the day cell grows. */
  Expand = 'expand',
}

/** Position of a placement relative to the whole event. */
export enum EventPosition {
  Single = 'single',
  Start = 'start',
  Middle = 'middle',
  End = 'end',
}

/**
 * One event drawn in one week row. `span` mode yields one placement per event
 * segment (clipped to the week); `repeat` mode yields one per covered day.
 * `startDate` / `endDate` are the whole event's dates; `startCol` / `span`
 * locate the placement inside the week.
 */
export interface EventPlacement<T = unknown> {
  event: CalendarEvent<T>;
  startCol: number;
  span: number;
  startDate: DateKey;
  endDate: DateKey;
  lane: number;
  isContinuedBefore: boolean;
  isContinuedAfter: boolean;
  position: EventPosition;
  isAllDay: boolean;
  isMultiDay: boolean;
  startMinutes: number;
}

export type Lanes = boolean[][];

/** Fields the week layout sets on each placement, on top of the shared event fields. */
export type LayoutPlacementFields<T> = Pick<
  EventPlacement<T>,
  'startCol' | 'span' | 'lane' | 'isContinuedBefore' | 'isContinuedAfter' | 'position'
>;

export interface OverflowOptions {
  overflow: OverflowMode;
  /** Used by `more`; floored, negative values count as 0. */
  maxVisible: number;
}

export interface DayLayout<T = unknown> {
  day: CalendarDay;
  /**
   * One entry per lane. A visible placement sits in the slot of its lane in
   * the column where it starts; every other entry is `null` (spacer, or the
   * lane continues from a bar that started earlier). Hidden placements are
   * never in a slot.
   */
  slots: (EventPlacement<T> | null)[];
  /** Every placement covering this day, in layout order. */
  events: EventPlacement<T>[];
  visible: EventPlacement<T>[];
  hidden: EventPlacement<T>[];
  hiddenCount: number;
}

export interface WeekLayout<T = unknown> {
  week: CalendarWeek;
  laneCount: number;
  days: DayLayout<T>[];
}

export interface CreateMonthViewOptions<T = unknown> {
  /** Any instant inside the month to show. */
  viewDate: Date;
  events: readonly CalendarEvent<T>[];
  /** IANA zone; defaults to the browser's zone. */
  timeZone?: string;
  /** Defaults to the runtime's default locale. */
  locale?: string;
  /** Defaults to the first day of the week for `locale`. */
  firstDayOfWeek?: DayOfWeek;
  /** Defaults to `fixed` (6 rows). */
  weeks?: WeeksMode;
  /** Defaults to `span`. */
  multiDayMode?: MultiDayMode;
  /** Defaults to `more`. */
  overflow?: OverflowMode;
  /** Defaults to 3. */
  maxVisible?: number;
  /** Current instant, used for `isToday`. */
  now: Date;
  onInvalid?: (invalid: InvalidEvent<T>) => void;
}

export interface MonthView<T = unknown> {
  grid: MonthGrid;
  range: VisibleRange;
  weeks: WeekLayout<T>[];
  invalid: InvalidEvent<T>[];
}
