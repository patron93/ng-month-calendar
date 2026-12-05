import { CalendarWidgetEventKind } from '../../calendar-widget.models';
import { CalendarWidgetLegendItem } from './calendar-widget-legend.models';

export const LEGEND_ITEMS: readonly CalendarWidgetLegendItem[] = [
  { kind: CalendarWidgetEventKind.Event, label: 'Events', isHexagon: false },
  { kind: CalendarWidgetEventKind.Learning, label: 'L&D Events', isHexagon: false },
  { kind: CalendarWidgetEventKind.Holiday, label: 'Holidays', isHexagon: false },
  { kind: CalendarWidgetEventKind.Vacation, label: 'Vacation', isHexagon: true },
  { kind: CalendarWidgetEventKind.PlannedVacation, label: 'Planned vacation', isHexagon: true },
];
