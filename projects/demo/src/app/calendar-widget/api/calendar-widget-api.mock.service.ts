import { Injectable } from '@angular/core';

import { Observable, of } from 'rxjs';

import { GetCalendarWidgetEventsReq, GetCalendarWidgetEventsRes } from '../calendar-widget.models';
import { CalendarWidgetApi } from './calendar-widget-api.interface';
import { generateCalendarWidgetEvents } from './calendar-widget.mocks';

@Injectable()
export class CalendarWidgetApiMockService implements CalendarWidgetApi {
  getEvents(params: GetCalendarWidgetEventsReq): Observable<GetCalendarWidgetEventsRes> {
    return of({ events: generateCalendarWidgetEvents(params.start, params.end) });
  }
}
