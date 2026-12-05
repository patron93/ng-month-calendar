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
  eventLabel: (event: { title: string; timeLabel?: string; isAllDay: boolean }) => string;
  loading: string;
  /** Twelve names, January first; overrides `Intl.DateTimeFormat` when set. */
  monthNames?: string[];
  /** Seven names per width, index 0 = Sunday; overrides `Intl.DateTimeFormat` when set. */
  weekdayNames?: { narrow?: string[]; short?: string[]; long?: string[] };
}
