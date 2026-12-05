import { CalendarWidgetDayInfo } from '../../calendar-widget.models';
import { CalendarWidgetDayMark } from './calendar-widget-datepicker.models';

export function dayMarkOf(
  isToday: boolean,
  info: CalendarWidgetDayInfo,
): CalendarWidgetDayMark | null {
  if (isToday) {
    return CalendarWidgetDayMark.Today;
  }

  if (info.isVacation) {
    return CalendarWidgetDayMark.Vacation;
  }

  return info.isPlanned ? CalendarWidgetDayMark.Planned : null;
}
