/** Date, time, and locale types of the date-time folder. */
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

export interface WeekdayName {
  dayOfWeek: DayOfWeek;
  narrow: string;
  short: string;
  long: string;
}
