import type { CalendarI18n } from './calendar-i18n';

const plural = new Intl.PluralRules('pl');
const EVENT_FORMS = { one: 'wydarzenie', few: 'wydarzenia', other: 'wydarzeń' } as const;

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
    const form = EVENT_FORMS[plural.select(eventCount) as keyof typeof EVENT_FORMS] ?? EVENT_FORMS.other;
    return `${formattedDate}, ${eventCount} ${form}`;
  },
  eventLabel: ({ title, timeLabel, allDay }) => {
    if (allDay) {
      return `${title}, cały dzień`;
    }
    return timeLabel ? `${timeLabel} ${title}` : title;
  },
  loading: 'Ładowanie…',
};
