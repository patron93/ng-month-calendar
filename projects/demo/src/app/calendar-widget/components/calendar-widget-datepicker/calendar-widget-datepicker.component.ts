import { ChangeDetectionStrategy, Component, input, model, output } from '@angular/core';

import {
  CalendarDayClick,
  DayLayout,
  MonthCalendarComponent,
  PtDayDirective,
  PtToolbarDirective,
  PtWeekdayHeaderDirective,
  VisibleRange,
  WeeksMode,
} from 'ng-month-calendar';

import { dayInfoOf } from '../../calendar-widget.helpers';
import {
  CalendarWidgetDayInfo,
  CalendarWidgetEvent,
  CalendarWidgetPayload,
} from '../../calendar-widget.models';
import { FIRST_DAY_OF_WEEK, WEEKDAY_LABEL_LENGTH } from './calendar-widget-datepicker.constants';
import { dayMarkOf } from './calendar-widget-datepicker.helpers';
import { CalendarWidgetDayMark } from './calendar-widget-datepicker.models';

@Component({
  selector: 'pt-calendar-widget-datepicker',
  templateUrl: './calendar-widget-datepicker.component.html',
  styleUrls: ['./calendar-widget-datepicker.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MonthCalendarComponent,
    PtToolbarDirective,
    PtWeekdayHeaderDirective,
    PtDayDirective,
  ],
})
export class CalendarWidgetDatepickerComponent {
  viewDate = model.required<Date>();
  events = input.required<readonly CalendarWidgetEvent[]>();
  locale = input.required<string>();

  dayClick = output<string>();
  rangeChange = output<VisibleRange>();

  protected readonly firstDayOfWeek = FIRST_DAY_OF_WEEK;
  protected readonly WeeksMode = WeeksMode;
  protected readonly dayMarks = CalendarWidgetDayMark;

  protected dayInfo(layout: DayLayout<CalendarWidgetPayload>): CalendarWidgetDayInfo {
    return dayInfoOf(layout.events.map(placement => placement.event));
  }

  protected dayMark(isToday: boolean, info: CalendarWidgetDayInfo): CalendarWidgetDayMark | null {
    return dayMarkOf(isToday, info);
  }

  protected weekdayLabel(short: string): string {
    return short.slice(0, WEEKDAY_LABEL_LENGTH);
  }

  protected handleDayClick(click: CalendarDayClick<CalendarWidgetPayload>): void {
    this.dayClick.emit(click.day.date);
  }
}
