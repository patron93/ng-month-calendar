/**
 * Types and enums of the calendar engine. Public names are re-exported from
 * `index.ts`; the rest stay internal to the engine.
 */

/** Calendar date as `YYYY-MM-DD`. */
export type DateKey = string;

/** Day of the week; `Sunday` is 0. */
export enum DayOfWeek {
  Sunday = 0,
  Monday = 1,
  Tuesday = 2,
  Wednesday = 3,
  Thursday = 4,
  Friday = 5,
  Saturday = 6,
}

/** Whether a month shows every week row or only the rows it needs. */
export enum WeeksMode {
  /** Always 6 rows. */
  Fixed = 'fixed',
  /** As many rows as the month needs. */
  Auto = 'auto',
}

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

/** Why an event was skipped during normalization. */
export enum InvalidReason {
  UnparseableDate = 'unparseable-date',
  EndBeforeStart = 'end-before-start',
}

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

export interface DateParts {
  year: number;
  month: number; // 1-12
  day: number; // 1-31
}

/** Parts of a wall-clock time read from `Intl.DateTimeFormat`. */
export interface WallParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

export interface ZonedDateTime {
  date: DateKey;
  /** Minutes since local midnight (seconds are truncated). */
  minutes: number;
}

export interface LocaleResolveOptions {
  /**
   * Set to `false` to skip `Intl.Locale` week info and use the built-in region table only.
   * Default `true`.
   */
  canUseIntlWeekInfo?: boolean;
}

export interface IntlWeekInfo {
  firstDay: number; // 1 = Monday … 7 = Sunday
  weekend: number[];
}

export interface LocaleWithWeekInfo extends Intl.Locale {
  getWeekInfo?: () => IntlWeekInfo;
  weekInfo?: IntlWeekInfo;
}

export interface BuildMonthGridOptions {
  /** Any instant inside the month to show; its month is taken in `timeZone`. */
  viewDate: Date;
  timeZone: string;
  firstDayOfWeek: DayOfWeek;
  /** `fixed` always has 6 rows; `auto` has as many as the month needs. */
  weeks: WeeksMode;
  weekend: readonly DayOfWeek[];
  now: Date;
}

export interface CalendarDay {
  date: DateKey;
  year: number;
  month: number; // 1-12
  day: number;
  dayOfWeek: DayOfWeek;
  /** Position within the week row, 0-6. */
  column: number;
  isToday: boolean;
  isWeekend: boolean;
  /** Belongs to an adjacent month. */
  isOutside: boolean;
}

export interface CalendarWeek {
  index: number;
  days: CalendarDay[];
}

export interface MonthGrid {
  year: number;
  month: number; // 1-12
  weeks: CalendarWeek[];
  range: VisibleRange;
}

/**
 * Rendered grid range. `end` is inclusive; `endInstantExclusive` is the start of the day after
 * `end`.
 */
export interface VisibleRange {
  start: DateKey;
  end: DateKey;
  startInstant: Date;
  endInstantExclusive: Date;
}

export interface WeekdayName {
  dayOfWeek: DayOfWeek;
  narrow: string;
  short: string;
  long: string;
}

export interface CalendarEvent<T = unknown> {
  id: string | number;
  title: string;
  /** ISO string or Date; date-only `YYYY-MM-DD` makes the event all-day. */
  start: Date | string;
  /** Omitted → same as `start`. All-day `end` is inclusive; timed `end` is exclusive. */
  end?: Date | string;
  isAllDay?: boolean;
  color?: string;
  textColor?: string;
  cssClass?: string | string[];
  /** Consumer payload, passed to templates untouched. */
  data?: T;
}

/**
 * An event resolved to calendar dates in the target time zone.
 * `endDate` is inclusive. `startMs` / `endMs` are instants; for all-day events
 * they are the start of `startDate` and the start of the day after `endDate`.
 */
export interface NormalizedEvent<T = unknown> {
  event: CalendarEvent<T>;
  /** Position in the input array. */
  index: number;
  isAllDay: boolean;
  startDate: DateKey;
  endDate: DateKey;
  startMs: number;
  endMs: number;
  /** Minutes since local midnight in the target zone; 0 for all-day events. */
  startMinutes: number;
  durationDays: number;
  isMultiDay: boolean;
}

export interface InvalidEvent<T = unknown> {
  event: CalendarEvent<T>;
  reason: InvalidReason;
}

export interface NormalizeEventsOptions<T = unknown> {
  timeZone: string;
  onInvalid?: (invalid: InvalidEvent<T>) => void;
}

/** One parsed `start`/`end` value. */
export interface ParsedPoint {
  /**
   * Calendar date in the zone: the literal date for date-only and wall-time strings, the zone
   * date for instants.
   */
  date: DateKey;
  /**
   * Date an all-day event takes from this value: the literal date of an ISO string, otherwise
   * `date`.
   */
  allDayDate: DateKey;
  /** Instant; `null` for date-only strings. */
  ms: number | null;
}

export type Outcome<T> = { normalized: NormalizedEvent<T> } | { reason: InvalidReason };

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

export interface FocusTargetOptions {
  firstDayOfWeek: DayOfWeek;
  /** Left/Right swap meaning when the calendar is laid out right-to-left. */
  isRtl: boolean;
}
