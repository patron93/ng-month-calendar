import { CalendarWidgetTab } from '../../calendar-widget.models';
import { CalendarWidgetTabItem } from './calendar-widget-events.models';

export const TAB_ITEMS: readonly CalendarWidgetTabItem[] = [
  { id: CalendarWidgetTab.All, label: 'All' },
  { id: CalendarWidgetTab.Events, label: 'Events' },
  { id: CalendarWidgetTab.Learning, label: 'L&D Events' },
  { id: CalendarWidgetTab.Holidays, label: 'Holidays' },
];

export const TABS_SCROLL_STEP = 120;

/** Tolerance for sub-pixel scroll positions. */
export const TABS_SCROLL_EPSILON = 1;

export const CALENDAR_WIDGET_EVENTS_LABELS = {
  tabs: 'Event types',
  scrollTabs: 'Scroll tabs',
  empty: 'No events this month',
};
