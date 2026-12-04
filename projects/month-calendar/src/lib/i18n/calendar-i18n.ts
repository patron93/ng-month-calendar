import { InjectionToken, Provider, Signal, isSignal, signal } from '@angular/core';
import { CALENDAR_I18N_EN } from './en';

export interface CalendarI18n {
  today: string;
  previousMonth: string;
  nextMonth: string;
  /** "+N more" link on a day with hidden events. */
  more: (count: number) => string;
  /** Grid `aria-label` from the visible month title. */
  gridLabel: (title: string) => string;
  /** Day cell `aria-label` from the formatted date and its event count. */
  dayLabel: (formattedDate: string, eventCount: number) => string;
  eventLabel: (event: { title: string; timeLabel?: string; allDay: boolean }) => string;
  loading: string;
  /** Twelve names, January first; overrides `Intl.DateTimeFormat` when set. */
  monthNames?: string[];
  /** Seven names per width, index 0 = Sunday; overrides `Intl.DateTimeFormat` when set. */
  weekdayNames?: { narrow?: string[]; short?: string[]; long?: string[] };
}

/** Global dictionary source; optional, so consumers inject it with `{ optional: true }`. */
export const CALENDAR_I18N = new InjectionToken<Signal<Partial<CalendarI18n>>>('CALENDAR_I18N');

/** Provides a global dictionary; a plain object is wrapped in a signal. */
export function provideCalendarI18n(dict: Partial<CalendarI18n> | Signal<Partial<CalendarI18n>>): Provider {
  const source = isSignal(dict) ? dict : signal(dict);
  return { provide: CALENDAR_I18N, useValue: source };
}

/**
 * Merges dictionaries key by key in call order: `en` first, then provider, then input.
 * `undefined` values are skipped, so a partial later layer keeps earlier values.
 */
export function mergeI18n(...parts: (Partial<CalendarI18n> | undefined)[]): CalendarI18n {
  const merged: CalendarI18n = { ...CALENDAR_I18N_EN };
  for (const part of parts) {
    if (!part) {
      continue;
    }
    for (const [key, value] of Object.entries(part)) {
      if (key !== 'weekdayNames' && value !== undefined) {
        (merged as unknown as Record<string, unknown>)[key] = value;
      }
    }
    if (part.weekdayNames) {
      const current = merged.weekdayNames ?? {};
      merged.weekdayNames = {
        narrow: part.weekdayNames.narrow ?? current.narrow,
        short: part.weekdayNames.short ?? current.short,
        long: part.weekdayNames.long ?? current.long,
      };
    }
  }
  return merged;
}
