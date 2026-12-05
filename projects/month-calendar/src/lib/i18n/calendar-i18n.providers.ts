import { InjectionToken, Provider, Signal, isSignal, signal } from '@angular/core';

import type { CalendarI18n } from './calendar-i18n.models';

/** Global dictionary source; optional, so consumers inject it with `{ optional: true }`. */
export const CALENDAR_I18N = new InjectionToken<Signal<Partial<CalendarI18n>>>('CALENDAR_I18N');

/** Provides a global dictionary; a plain object is wrapped in a signal. */
export function provideCalendarI18n(
  dict: Partial<CalendarI18n> | Signal<Partial<CalendarI18n>>,
): Provider {
  const source = isSignal(dict) ? dict : signal(dict);
  return { provide: CALENDAR_I18N, useValue: source };
}
