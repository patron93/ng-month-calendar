import type { CalendarI18n } from './calendar-i18n.models';

const RU_PLURAL_RULES = new Intl.PluralRules('ru');
const RU_EVENT_FORMS = {
  one: 'событие',
  few: 'события',
  other: 'событий',
} as const;
const PL_PLURAL_RULES = new Intl.PluralRules('pl');
const PL_EVENT_FORMS = {
  one: 'wydarzenie',
  few: 'wydarzenia',
  other: 'wydarzeń',
} as const;

/** Built-in English dictionary. */
export const CALENDAR_I18N_EN: CalendarI18n = {
  today: 'Today',
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  more: (count) => `+${count} more`,
  gridLabel: (title) => title,
  dayLabel: (formattedDate, eventCount) => {
    if (eventCount === 0) {
      return formattedDate;
    }
    return `${formattedDate}, ${eventCount} ${eventCount === 1 ? 'event' : 'events'}`;
  },
  eventLabel: ({ title, timeLabel, isAllDay }) => {
    if (isAllDay) {
      return `${title}, all day`;
    }
    return timeLabel ? `${timeLabel} ${title}` : title;
  },
  loading: 'Loading…',
};

/** Built-in Russian dictionary; event count uses `Intl.PluralRules('ru')`. */
export const CALENDAR_I18N_RU: CalendarI18n = {
  today: 'Сегодня',
  previousMonth: 'Предыдущий месяц',
  nextMonth: 'Следующий месяц',
  more: (count) => `+${count} ещё`,
  gridLabel: (title) => title,
  dayLabel: (formattedDate, eventCount) => {
    if (eventCount === 0) {
      return formattedDate;
    }
    const form =
      RU_EVENT_FORMS[RU_PLURAL_RULES.select(eventCount) as keyof typeof RU_EVENT_FORMS] ??
      RU_EVENT_FORMS.other;
    return `${formattedDate}, ${eventCount} ${form}`;
  },
  eventLabel: ({ title, timeLabel, isAllDay }) => {
    if (isAllDay) {
      return `${title}, весь день`;
    }
    return timeLabel ? `${timeLabel} ${title}` : title;
  },
  loading: 'Загрузка…',
};

/** Built-in Polish dictionary; event count uses `Intl.PluralRules('pl')`. */
export const CALENDAR_I18N_PL: CalendarI18n = {
  today: 'Dziś',
  previousMonth: 'Poprzedni miesiąc',
  nextMonth: 'Następny miesiąc',
  more: (count) => `+${count} więcej`,
  gridLabel: (title) => title,
  dayLabel: (formattedDate, eventCount) => {
    if (eventCount === 0) {
      return formattedDate;
    }
    const form =
      PL_EVENT_FORMS[PL_PLURAL_RULES.select(eventCount) as keyof typeof PL_EVENT_FORMS] ??
      PL_EVENT_FORMS.other;
    return `${formattedDate}, ${eventCount} ${form}`;
  },
  eventLabel: ({ title, timeLabel, isAllDay }) => {
    if (isAllDay) {
      return `${title}, cały dzień`;
    }
    return timeLabel ? `${timeLabel} ${title}` : title;
  },
  loading: 'Ładowanie…',
};
