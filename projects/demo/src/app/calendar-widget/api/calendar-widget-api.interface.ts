import { InjectionToken } from '@angular/core';

import { Observable } from 'rxjs';

import { GetCalendarWidgetEventsReq, GetCalendarWidgetEventsRes } from '../calendar-widget.models';

export interface CalendarWidgetApi {
  getEvents(params: GetCalendarWidgetEventsReq): Observable<GetCalendarWidgetEventsRes>;
}

export const CALENDAR_WIDGET_API = new InjectionToken<CalendarWidgetApi>('CALENDAR_WIDGET_API');
