import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CALENDAR_CLOCK, CALENDAR_I18N_EN, provideCalendarI18n } from 'ng-month-calendar';

import { calendarDictionary } from '../app.config';
import { monthEvents } from './api/calendar-widget.mocks';
import { CalendarWidgetComponent } from './calendar-widget.component';
import { CalendarWidgetEventKind } from './calendar-widget.models';
import { CalendarWidgetStore } from './calendar-widget.store';

const FIXED_NOW = '2026-12-04T10:00:00Z';
const BLOCK = 'pt-calendar-widget';
const DATEPICKER = 'pt-calendar-widget-datepicker';
const EVENTS = 'pt-calendar-widget-events';
const POPOVER = 'pt-calendar-widget-day-popover';

describe('CalendarWidgetComponent', () => {
  let fixture: ComponentFixture<CalendarWidgetComponent>;
  let root: HTMLElement;
  let store: CalendarWidgetStore;

  beforeEach(async () => {
    calendarDictionary.set(CALENDAR_I18N_EN);
    await TestBed.configureTestingModule({
      imports: [CalendarWidgetComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideCalendarI18n(calendarDictionary),
        { provide: CALENDAR_CLOCK, useValue: () => new Date(FIXED_NOW) },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CalendarWidgetComponent);
    fixture.componentRef.setInput('locale', 'en-US');
    root = fixture.nativeElement as HTMLElement;
    store = fixture.debugElement.injector.get(CalendarWidgetStore);
    await settle();
  });

  async function settle(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    await fixture.whenStable();
  }

  function cell(date: string): HTMLElement {
    const el = root.querySelector<HTMLElement>(`[data-date="${date}"]`);

    if (!el) {
      throw new Error(`no cell ${date}`);
    }

    return el;
  }

  async function click(el: HTMLElement): Promise<void> {
    el.click();
    await settle();
  }

  function rowTitles(): string[] {
    return [...root.querySelectorAll(`.${EVENTS}__row-title`)]
      .map(el => el.textContent?.trim() ?? '');
  }

  function rowSubs(): string[] {
    return [...root.querySelectorAll(`.${EVENTS}__row-sub`)]
      .map(el => el.textContent?.trim() ?? '');
  }

  function tab(label: string): HTMLElement {
    const el = [...root.querySelectorAll<HTMLElement>('[role="tab"]')]
      .find(t => t.textContent?.trim() === label);

    if (!el) {
      throw new Error(`no tab ${label}`);
    }

    return el;
  }

  it('renders the title, weekday headers, month title and legend', () => {
    expect(root.querySelector(`.${BLOCK}__title`)?.textContent?.trim()).toBe('Calendar');

    const weekdays = [...root.querySelectorAll(`.${DATEPICKER}__weekday`)]
      .map(el => el.textContent?.trim());

    expect(weekdays).toEqual(['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']);
    expect(root.querySelector(`.${DATEPICKER}__title`)?.textContent?.trim()).toBe('December 2026');
    expect(root.querySelectorAll('.pt-calendar-widget-legend__item').length).toBe(5);
    expect(root.querySelector<HTMLAnchorElement>(`.${BLOCK}__open-link`)?.getAttribute('href'))
      .toBe('#lazy-loading');
  });

  it('marks today, vacation and planned days with hexagons', () => {
    const events = monthEvents('2026-12');
    const vacation = events.find(event => event.data?.kind === CalendarWidgetEventKind.Vacation);
    const planned = events
      .find(event => event.data?.kind === CalendarWidgetEventKind.PlannedVacation);
    const hex = (date: string, modifier: string): Element | null =>
      cell(date).querySelector(`.${DATEPICKER}__hex_${modifier}`);

    expect(hex('2026-12-04', 'today')).not.toBeNull();
    expect(hex(String(vacation?.start), 'vacation')).not.toBeNull();
    expect(hex(String(planned?.start), 'planned')).not.toBeNull();
    expect(hex(String(vacation?.start), 'planned')).toBeNull();
  });

  it('shows one dot per kind in event, learning, holiday order', () => {
    const events = monthEvents('2026-12');
    const dotsOf = (date: string): string[] =>
      [...cell(date).querySelectorAll(`.${DATEPICKER}__dot`)]
        .map(el => el.getAttribute('data-kind') ?? '');
    const holiday = dotsOf('2026-12-25');

    expect(holiday).toContain('holiday');
    expect(holiday[holiday.length - 1]).toBe('holiday');

    const dotted = events.filter(event => (
      event.data?.kind === CalendarWidgetEventKind.Event
      || event.data?.kind === CalendarWidgetEventKind.Learning
    ));

    for (const event of dotted) {
      const dots = dotsOf(String(event.start));

      expect(dots).toContain(event.data?.kind);
      expect(new Set(dots).size).toBe(dots.length);
      expect(dots).toEqual(['event', 'learning', 'holiday'].filter(kind => dots.includes(kind)));
    }
  });

  it('lists the shown month sorted and filters by tab', async () => {
    expect(rowTitles().length).toBeGreaterThan(0);

    const dates = [...root.querySelectorAll(`.${EVENTS}__badge-day`)]
      .map(el => Number(el.textContent));

    expect(dates).toEqual([...dates].sort((a, b) => a - b));
    expect(root.querySelector(`.${EVENTS}__badge-month`)?.textContent?.trim()).toBe('DEC');
    expect(tab('All').getAttribute('aria-selected')).toBe('true');

    await click(tab('Events'));

    const events = monthEvents('2026-12')
      .filter(e => e.data?.kind === CalendarWidgetEventKind.Event);

    expect(rowTitles().length).toBe(events.length);
    expect(rowSubs().every(text => text.startsWith('Event |'))).toBe(true);
    expect(tab('Events').getAttribute('aria-selected')).toBe('true');
    expect(tab('All').getAttribute('aria-selected')).toBe('false');

    await click(tab('Holidays'));
    expect(rowTitles()).toEqual(['Christmas Eve', 'Christmas Day', 'New Year\'s Eve']);

    await click(tab('L&D Events'));
    expect(rowSubs().every(text => text.startsWith('L&D Event |'))).toBe(true);
  });

  it('opens the popover for a clicked day, toggles it and closes on Escape', async () => {
    await click(cell('2026-12-25'));
    expect(store.selectedDate()).toBe('2026-12-25');

    const popover = root.querySelector<HTMLElement>(`.${POPOVER}`);

    expect(popover?.getAttribute('role')).toBe('dialog');
    expect(popover?.textContent).toContain('Friday, December 25, 2026');
    expect(popover?.textContent).toContain('Christmas Day');

    await click(cell('2026-12-25'));
    expect(store.selectedDate()).toBeNull();

    await click(cell('2026-12-25'));
    await click(cell('2026-12-24'));
    expect(store.selectedDate()).toBe('2026-12-24');
    expect(root.querySelector(`.${POPOVER}`)?.textContent).toContain('Christmas Eve');

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await settle();
    expect(store.selectedDate()).toBeNull();
    expect(root.querySelector(`.${POPOVER}`)?.textContent?.trim()).toBe('');
  });

  it('opens the popover from an event row and closes on an outside pointerdown', async () => {
    await click(root.querySelector<HTMLElement>(`.${EVENTS}__row`) as HTMLElement);
    expect(store.selectedDate()).not.toBeNull();

    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    await settle();
    expect(store.selectedDate()).toBeNull();
  });

  it('closes the popover with the close button and reports empty days', async () => {
    const events = monthEvents('2026-12');
    const occupied = new Set(
      events.map(e => String(e.start).slice(0, 10))
        .concat(['2026-12-24', '2026-12-25', '2026-12-31']),
    );
    const vacation = events.filter(e => e.data?.kind?.includes('vacation'));
    const isBlocked = (date: string): boolean =>
      occupied.has(date) || vacation.some(e => String(e.start) <= date && date <= String(e.end));
    const empty = [
      '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-05',
      '2026-12-06', '2026-12-13', '2026-12-20', '2026-12-27',
    ].find(date => !isBlocked(date)) as string;

    await click(cell(empty));
    expect(root.querySelector(`.${POPOVER}`)?.textContent).toContain('No events');

    root.querySelector<HTMLButtonElement>(`.${POPOVER}__close`)?.click();
    await settle();
    expect(store.selectedDate()).toBeNull();
  });

  it('shows vacation status in the popover', async () => {
    const vacation = monthEvents('2026-12')
      .find(e => e.data?.kind === CalendarWidgetEventKind.Vacation);

    await click(cell(String(vacation?.start)));
    expect(root.querySelector(`.${POPOVER}`)?.textContent).toContain('Vacation');
  });

  it('moves to January 2027, updates the list and closes the popover', async () => {
    await click(cell('2026-12-25'));
    expect(store.selectedDate()).not.toBeNull();

    const next = root.querySelectorAll<HTMLButtonElement>(`.${DATEPICKER}__nav`)[1];

    expect(next.getAttribute('aria-label')).toBe('Next month');
    next.click();
    await settle();
    expect(root.querySelector(`.${DATEPICKER}__title`)?.textContent?.trim()).toBe('January 2027');
    expect(store.selectedDate()).toBeNull();

    await click(tab('Holidays'));
    expect(rowTitles()).toEqual(['New Year\'s Day']);
    expect(root.querySelector(`.${EVENTS}__badge-month`)?.textContent?.trim()).toBe('JAN');
  });
});
