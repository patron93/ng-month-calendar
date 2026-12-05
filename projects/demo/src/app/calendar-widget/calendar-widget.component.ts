import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';

import { CALENDAR_WIDGET_API, CalendarWidgetApiMockService } from './api';
import {
  CalendarWidgetDatepickerComponent,
  CalendarWidgetDayPopoverComponent,
  CalendarWidgetEventsComponent,
  CalendarWidgetLegendComponent,
} from './components';
import {
  CALENDAR_WIDGET_LABELS,
  DEFAULT_LOCALE,
  OPEN_CALENDAR_HREF,
} from './calendar-widget.constants';
import { CalendarWidgetStore } from './calendar-widget.store';

@Component({
  selector: 'pt-calendar-widget',
  templateUrl: './calendar-widget.component.html',
  styleUrls: ['./calendar-widget.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CalendarWidgetDatepickerComponent,
    CalendarWidgetDayPopoverComponent,
    CalendarWidgetEventsComponent,
    CalendarWidgetLegendComponent,
  ],
  providers: [
    CalendarWidgetStore,
    {
      provide: CALENDAR_WIDGET_API,
      useClass: CalendarWidgetApiMockService,
    },
  ],
})
export class CalendarWidgetComponent {
  locale = input(DEFAULT_LOCALE);

  protected readonly store = inject(CalendarWidgetStore);
  protected readonly labels = CALENDAR_WIDGET_LABELS;
  protected readonly openCalendarHref = OPEN_CALENDAR_HREF;
}
