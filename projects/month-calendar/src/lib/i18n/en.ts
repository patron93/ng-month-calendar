import type { CalendarI18n } from './calendar-i18n';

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
  eventLabel: ({ title, timeLabel, allDay }) => {
    if (allDay) {
      return `${title}, all day`;
    }
    return timeLabel ? `${timeLabel} ${title}` : title;
  },
  loading: 'Loading…',
};
