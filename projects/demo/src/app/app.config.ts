import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  provideZonelessChangeDetection,
  signal,
} from '@angular/core';
import { CALENDAR_I18N_EN, CalendarI18n, provideCalendarI18n } from 'ng-month-calendar';

/** Global calendar dictionary; the demo's language switch writes to it at runtime. */
export const calendarDictionary = signal<Partial<CalendarI18n>>(CALENDAR_I18N_EN);

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideCalendarI18n(calendarDictionary),
  ],
};
