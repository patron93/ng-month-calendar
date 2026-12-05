import { CALENDAR_I18N_EN } from './calendar-i18n.constants';
import type { CalendarI18n } from './calendar-i18n.models';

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
