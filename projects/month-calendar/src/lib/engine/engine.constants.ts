import { DayOfWeek } from './engine.models';

export const DAYS_PER_WEEK = 7;
/** Rows in a `fixed` month grid. */
export const FIXED_WEEK_ROW_COUNT = 6;
/** Index of the last column of a week row. */
export const LAST_WEEK_COLUMN = DAYS_PER_WEEK - 1;
export const MONTHS_PER_YEAR = 12;
export const MS_PER_SECOND = 1000;
export const MS_PER_MINUTE = 60_000;
export const MS_PER_DAY = 86_400_000;
export const MINUTES_PER_HOUR = 60;
export const HOURS_PER_DAY = 24;
export const NOON_HOUR = 12;
export const MAX_HOUR = 23;
export const MAX_MINUTE = 59;
export const MAX_SECOND = 59;
export const YEAR_DIGITS = 4;
export const MONTH_DAY_DIGITS = 2;
export const MILLISECOND_DIGITS = 3;
/** Halves the time range in each step of the DST gap search. */
export const BISECTION_DIVISOR = 2;
export const DEFAULT_MAX_VISIBLE = 3;
/** Sunday 2024-01-07 is the reference week for weekday names. */
export const REFERENCE_YEAR = 2024;
export const REFERENCE_SUNDAY_DAY = 7;

export const DATE_KEY = /^(\d{4})-(\d{2})-(\d{2})$/;
export const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;
export const LOCAL_DATE_TIME = /^(\d{4}-\d{2}-\d{2})[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d+))?)?$/;
export const ISO_DATE_PREFIX = /^\d{4}-\d{2}-\d{2}/;

/** CLDR regions whose week starts on Sunday. */
export const SUNDAY_FIRST_REGIONS = new Set([
  'AG', 'AS', 'AU', 'BD', 'BR', 'BS', 'BT', 'BW', 'BZ', 'CA', 'CN', 'CO', 'DM', 'DO', 'ET',
  'GT', 'GU', 'HK', 'HN', 'ID', 'IL', 'IN', 'JM', 'JP', 'KE', 'KH', 'KR', 'LA', 'MH', 'MM',
  'MO', 'MT', 'MX', 'MZ', 'NI', 'NP', 'PA', 'PE', 'PH', 'PK', 'PR', 'PT', 'PY', 'SA', 'SG',
  'SV', 'TH', 'TT', 'TW', 'UM', 'US', 'VE', 'VI', 'WS', 'YE', 'ZA', 'ZW',
]);

/** CLDR regions whose week starts on Saturday. */
export const SATURDAY_FIRST_REGIONS = new Set([
  'AE', 'AF', 'BH', 'DJ', 'DZ', 'EG', 'IQ', 'IR', 'JO', 'KW', 'LY', 'OM', 'QA', 'SD', 'SY',
]);

/** Weekend used when the locale gives no week info: Saturday and Sunday. */
export const DEFAULT_WEEKEND: readonly DayOfWeek[] = [DayOfWeek.Saturday, DayOfWeek.Sunday];

export const TIME_ZONE_FORMAT_LOCALE = 'en-US';
export const TIME_ZONE_HOUR_CYCLE = 'h23';

/** Two-digit minutes in time labels, e.g. "9:05". */
export const MINUTE_FORMAT = '2-digit';
