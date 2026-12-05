import { TestBed } from '@angular/core/testing';
import { computed, signal } from '@angular/core';

import { CALENDAR_I18N_EN, CALENDAR_I18N_PL, CALENDAR_I18N_RU } from './calendar-i18n.constants';
import type { CalendarI18n } from './calendar-i18n.models';
import { mergeI18n } from './calendar-i18n.helpers';
import { CALENDAR_I18N, provideCalendarI18n } from './calendar-i18n.providers';

describe('mergeI18n', () => {
  it('returns the English dictionary when no layers are given', () => {
    expect(mergeI18n().today).toBe('Today');
    expect(mergeI18n(undefined).nextMonth).toBe('Next month');
  });

  it('merges en → provider → input, later layers win key by key', () => {
    const merged = mergeI18n(
      { today: 'Provider today', loading: 'Provider loading' },
      { today: 'Input today' },
    );
    expect(merged.today).toBe('Input today');
    expect(merged.loading).toBe('Provider loading');
    expect(merged.previousMonth).toBe('Previous month');
  });

  it('keeps earlier values for keys a partial input does not set', () => {
    const merged = mergeI18n(
      { loading: 'Provider loading' },
      { more: (count) => `${count} others` },
    );
    expect(merged.more(4)).toBe('4 others');
    expect(merged.loading).toBe('Provider loading');
    expect(merged.today).toBe('Today');
  });

  it('skips undefined values so they do not erase earlier layers', () => {
    const merged = mergeI18n({ today: 'Provider today' }, { today: undefined });
    expect(merged.today).toBe('Provider today');
  });

  it('merges weekdayNames per width', () => {
    const merged = mergeI18n(
      { weekdayNames: { short: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] } },
      { weekdayNames: { narrow: ['S', 'M', 'T', 'W', 'T', 'F', 'S'] } },
    );
    expect(merged.weekdayNames?.short?.[0]).toBe('Su');
    expect(merged.weekdayNames?.narrow?.[1]).toBe('M');
    expect(merged.weekdayNames?.long).toBeUndefined();
  });
});

describe('provideCalendarI18n', () => {
  it('provides a plain object wrapped in a signal', () => {
    TestBed.configureTestingModule({ providers: [provideCalendarI18n({ today: 'Dziś' })] });
    const source = TestBed.inject(CALENDAR_I18N);
    expect(mergeI18n(source()).today).toBe('Dziś');
  });

  it('provides a WritableSignal as is and recomputes merged labels after set', () => {
    const dict = signal<Partial<CalendarI18n>>({ today: 'First' });
    TestBed.configureTestingModule({ providers: [provideCalendarI18n(dict)] });

    const source = TestBed.inject(CALENDAR_I18N);
    expect(source).toBe(dict);

    const input: Partial<CalendarI18n> = { nextMonth: 'Input next' };
    const today = computed(() => mergeI18n(source(), input).today);
    const nextMonth = computed(() => mergeI18n(source(), input).nextMonth);
    expect(today()).toBe('First');

    dict.set({ today: 'Second' });
    expect(today()).toBe('Second');
    expect(nextMonth()).toBe('Input next');
  });
});

describe('built-in dictionaries', () => {
  it('en: singular and plural event counts in dayLabel', () => {
    expect(CALENDAR_I18N_EN.dayLabel('March 1', 0)).toBe('March 1');
    expect(CALENDAR_I18N_EN.dayLabel('March 1', 1)).toBe('March 1, 1 event');
    expect(CALENDAR_I18N_EN.dayLabel('March 1', 2)).toBe('March 1, 2 events');
  });

  it('en: eventLabel for all-day and timed events', () => {
    const title = 'Launch';
    expect(CALENDAR_I18N_EN.eventLabel({ title, isAllDay: true })).toBe('Launch, all day');
    expect(CALENDAR_I18N_EN.eventLabel({ title, timeLabel: '9:30', isAllDay: false })).toBe(
      '9:30 Launch',
    );
    expect(CALENDAR_I18N_EN.more(3)).toBe('+3 more');
  });

  it('ru: dayLabel plural forms for 1, 2 and 5', () => {
    expect(CALENDAR_I18N_RU.dayLabel('D', 1)).toBe('D, 1 событие');
    expect(CALENDAR_I18N_RU.dayLabel('D', 2)).toBe('D, 2 события');
    expect(CALENDAR_I18N_RU.dayLabel('D', 5)).toBe('D, 5 событий');
  });

  it('ru: eventLabel and more', () => {
    const title = 'Встреча';
    expect(CALENDAR_I18N_RU.eventLabel({ title, isAllDay: true })).toBe(
      `${title}, весь день`,
    );
    expect(CALENDAR_I18N_RU.eventLabel({ title, timeLabel: '9:30', isAllDay: false })).toBe(
      '9:30 Встреча',
    );
    expect(CALENDAR_I18N_RU.more(2)).toBe('+2 ещё');
  });

  it('pl: dayLabel plural forms for 1, 2 and 5', () => {
    expect(CALENDAR_I18N_PL.dayLabel('D', 1)).toBe('D, 1 wydarzenie');
    expect(CALENDAR_I18N_PL.dayLabel('D', 2)).toBe('D, 2 wydarzenia');
    expect(CALENDAR_I18N_PL.dayLabel('D', 5)).toBe('D, 5 wydarzeń');
  });

  it('pl: eventLabel and more', () => {
    const title = 'Spotkanie';
    expect(CALENDAR_I18N_PL.eventLabel({ title, isAllDay: true })).toBe(
      `${title}, cały dzień`,
    );
    expect(CALENDAR_I18N_PL.eventLabel({ title, timeLabel: '9:30', isAllDay: false })).toBe(
      '9:30 Spotkanie',
    );
    expect(CALENDAR_I18N_PL.more(2)).toBe('+2 więcej');
  });
});
