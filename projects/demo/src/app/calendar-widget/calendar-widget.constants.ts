import {
  CalendarWidgetEventKind,
  CalendarWidgetListedKind,
  CalendarWidgetPopoverDay,
  CalendarWidgetTab,
} from './calendar-widget.models';

export const DEFAULT_LOCALE = 'en-US';

export const DATE_KEY_LENGTH = 10;

export const MONTH_KEY_LENGTH = 7;

export const OPEN_CALENDAR_HREF = '#lazy-loading';

/** Marker dots of a day follow this order. */
export const DOT_ORDER: readonly CalendarWidgetListedKind[] = [
  CalendarWidgetEventKind.Event,
  CalendarWidgetEventKind.Learning,
  CalendarWidgetEventKind.Holiday,
];

/** Event kind each tab filters by; `null` shows every listed kind. */
export const TAB_KINDS: Readonly<Record<CalendarWidgetTab, CalendarWidgetListedKind | null>> = {
  [CalendarWidgetTab.All]: null,
  [CalendarWidgetTab.Events]: CalendarWidgetEventKind.Event,
  [CalendarWidgetTab.Learning]: CalendarWidgetEventKind.Learning,
  [CalendarWidgetTab.Holidays]: CalendarWidgetEventKind.Holiday,
};

export const EMPTY_POPOVER_DAY: CalendarWidgetPopoverDay = {
  items: [],
  isVacation: false,
  isPlanned: false,
};

export const CALENDAR_WIDGET_LABELS = {
  title: 'Calendar',
  openCalendar: 'Open calendar',
};
