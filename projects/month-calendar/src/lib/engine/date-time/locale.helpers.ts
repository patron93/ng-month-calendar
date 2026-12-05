import {
  DAYS_PER_WEEK,
  DEFAULT_WEEKEND,
  SATURDAY_FIRST_REGIONS,
  SUNDAY_FIRST_REGIONS,
} from './date-time.constants';
import {
  DayOfWeek,
  IntlWeekInfo,
  LocaleResolveOptions,
  LocaleWithWeekInfo,
} from './date-time.models';

function parseLocale(locale: string): Intl.Locale | null {
  try {
    return new Intl.Locale(locale);
  } catch {
    return null;
  }
}

function readIntlWeekInfo(locale: Intl.Locale): IntlWeekInfo | undefined {
  const withWeekInfo = locale as LocaleWithWeekInfo;
  try {
    return withWeekInfo.getWeekInfo?.() ?? withWeekInfo.weekInfo;
  } catch {
    return undefined;
  }
}

function regionOf(locale: Intl.Locale): string | undefined {
  try {
    return locale.maximize().region;
  } catch {
    return undefined;
  }
}

/** Maps Intl's 1-7 (Monday-Sunday, 7 = Sunday) onto 0-6 (0 = Sunday). */
function toDayOfWeek(value: number): DayOfWeek {
  return (value % DAYS_PER_WEEK) as DayOfWeek;
}

/**
 * First day of the week for a locale: `Intl.Locale` week info, then the
 * built-in CLDR region table, then Monday. Invalid locale strings give Monday.
 */
export function resolveFirstDayOfWeek(
  locale: string,
  options: LocaleResolveOptions = {},
): DayOfWeek {
  const parsed = parseLocale(locale);
  if (!parsed) {
    return DayOfWeek.Monday;
  }

  if (options.canUseIntlWeekInfo !== false) {
    const info = readIntlWeekInfo(parsed);
    if (info && typeof info.firstDay === 'number') {
      return toDayOfWeek(info.firstDay);
    }
  }

  const region = regionOf(parsed);
  if (region && SUNDAY_FIRST_REGIONS.has(region)) {
    return DayOfWeek.Sunday;
  }
  if (region && SATURDAY_FIRST_REGIONS.has(region)) {
    return DayOfWeek.Saturday;
  }
  return DayOfWeek.Monday;
}

/** Weekend days from `Intl.Locale` week info, else Saturday and Sunday. */
export function resolveWeekend(locale: string, options: LocaleResolveOptions = {}): DayOfWeek[] {
  const parsed = parseLocale(locale);
  if (parsed && options.canUseIntlWeekInfo !== false) {
    const info = readIntlWeekInfo(parsed);
    if (info && Array.isArray(info.weekend)) {
      return info.weekend.map(toDayOfWeek);
    }
  }
  return [...DEFAULT_WEEKEND];
}
