import type {
  CalendarDay,
  CalendarEvent,
  DayLayout,
  EventPlacement,
  EventPosition,
  VisibleRange,
  WeekdayName,
} from '../engine';
import type { CalendarI18n } from '../i18n';

export interface PtToolbarContext {
  $implicit: { title: string; viewDate: Date; range: VisibleRange };
  prev: () => void;
  next: () => void;
  today: () => void;
  i18n: CalendarI18n;
}

export interface PtWeekdayHeaderContext {
  $implicit: WeekdayName;
  index: number;
}

export interface PtDayContext<T = unknown> {
  $implicit: CalendarDay;
  layout: DayLayout<T>;
  isFocused: boolean;
}

export interface PtDayNumberContext {
  $implicit: CalendarDay;
  label: string;
}

export interface PtEventContext<T = unknown> {
  $implicit: CalendarEvent<T>;
  placement: EventPlacement<T>;
  position: EventPosition;
  isContinuedBefore: boolean;
  isContinuedAfter: boolean;
  isAllDay: boolean;
  isMultiDay: boolean;
  day: CalendarDay;
  /** Local start time, or `undefined` for all-day and multi-day events. */
  timeLabel: string | undefined;
}

export interface PtMoreContext<T = unknown> {
  $implicit: number;
  count: number;
  day: CalendarDay;
  hidden: CalendarEvent<T>[];
}

export interface PtLoadingContext {
  i18n: CalendarI18n;
}
