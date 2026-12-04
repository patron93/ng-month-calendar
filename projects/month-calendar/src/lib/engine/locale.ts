import { DayOfWeek } from './dates';

export interface LocaleResolveOptions {
  /** Set to `false` to skip `Intl.Locale` week info and use the built-in region table only. Default `true`. */
  useIntlWeekInfo?: boolean;
}

/** CLDR regions whose week starts on Sunday. */
const SUNDAY_FIRST_REGIONS = new Set([
  'AG', 'AS', 'AU', 'BD', 'BR', 'BS', 'BT', 'BW', 'BZ', 'CA', 'CN', 'CO', 'DM', 'DO', 'ET',
  'GT', 'GU', 'HK', 'HN', 'ID', 'IL', 'IN', 'JM', 'JP', 'KE', 'KH', 'KR', 'LA', 'MH', 'MM',
  'MO', 'MT', 'MX', 'MZ', 'NI', 'NP', 'PA', 'PE', 'PH', 'PK', 'PR', 'PT', 'PY', 'SA', 'SG',
  'SV', 'TH', 'TT', 'TW', 'UM', 'US', 'VE', 'VI', 'WS', 'YE', 'ZA', 'ZW',
]);

/** CLDR regions whose week starts on Saturday. */
const SATURDAY_FIRST_REGIONS = new Set([
  'AE', 'AF', 'BH', 'DJ', 'DZ', 'EG', 'IQ', 'IR', 'JO', 'KW', 'LY', 'OM', 'QA', 'SD', 'SY',
]);

interface IntlWeekInfo {
  firstDay: number; // 1 = Monday … 7 = Sunday
  weekend: number[];
}

interface LocaleWithWeekInfo extends Intl.Locale {
  getWeekInfo?: () => IntlWeekInfo;
  weekInfo?: IntlWeekInfo;
}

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
  return (value % 7) as DayOfWeek;
}

/**
 * First day of the week for a locale: `Intl.Locale` week info, then the
 * built-in CLDR region table, then Monday. Invalid locale strings give Monday.
 */
export function resolveFirstDayOfWeek(locale: string, options: LocaleResolveOptions = {}): DayOfWeek {
  const parsed = parseLocale(locale);
  if (!parsed) {
    return 1;
  }

  if (options.useIntlWeekInfo !== false) {
    const info = readIntlWeekInfo(parsed);
    if (info && typeof info.firstDay === 'number') {
      return toDayOfWeek(info.firstDay);
    }
  }

  const region = regionOf(parsed);
  if (region && SUNDAY_FIRST_REGIONS.has(region)) {
    return 0;
  }
  if (region && SATURDAY_FIRST_REGIONS.has(region)) {
    return 6;
  }
  return 1;
}

/** Weekend days from `Intl.Locale` week info, else `[6, 0]` (Saturday, Sunday). */
export function resolveWeekend(locale: string, options: LocaleResolveOptions = {}): DayOfWeek[] {
  const parsed = parseLocale(locale);
  if (parsed && options.useIntlWeekInfo !== false) {
    const info = readIntlWeekInfo(parsed);
    if (info && Array.isArray(info.weekend)) {
      return info.weekend.map(toDayOfWeek);
    }
  }
  return [6, 0];
}
