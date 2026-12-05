import { CalendarWidgetEventKind } from '../../calendar-widget.models';

export interface CalendarWidgetLegendItem {
  kind: CalendarWidgetEventKind;
  label: string;
  /** Vacation kinds are drawn as hexagons, the rest as dots. */
  isHexagon: boolean;
}
