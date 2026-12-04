import type { CalendarI18n } from './calendar-i18n';

const plural = new Intl.PluralRules('ru');
const EVENT_FORMS = { one: 'событие', few: 'события', other: 'событий' } as const;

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
    const form = EVENT_FORMS[plural.select(eventCount) as keyof typeof EVENT_FORMS] ?? EVENT_FORMS.other;
    return `${formattedDate}, ${eventCount} ${form}`;
  },
  eventLabel: ({ title, timeLabel, allDay }) => {
    if (allDay) {
      return `${title}, весь день`;
    }
    return timeLabel ? `${timeLabel} ${title}` : title;
  },
  loading: 'Загрузка…',
};
