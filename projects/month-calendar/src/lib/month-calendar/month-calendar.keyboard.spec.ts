import { Component, LOCALE_ID, provideZonelessChangeDetection, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CALENDAR_CLOCK } from '../clock';
import { CalendarEvent, DayOfWeek, formatDayLabelDate, KeyboardKey, VisibleRange, WeeksMode } from '../engine';
import { CALENDAR_I18N_EN } from '../i18n';
import { MonthCalendarComponent } from './month-calendar.component';
import type { CalendarDayClick, CalendarEventClick } from './month-calendar.models';

const TODAY = new Date('2026-12-15T12:00:00Z');
const DECEMBER = new Date('2026-12-15T12:00:00Z');
const JANUARY = new Date('2027-01-15T12:00:00Z');

let clockNow: Date;

@Component({
  imports: [MonthCalendarComponent],
  template: `
    <div [attr.dir]="dir()">
      <pt-month-calendar
        [(viewDate)]="month"
        [events]="events()"
        [weeks]="weeks()"
        locale="en-US"
        timeZone="Europe/Warsaw"
        [firstDayOfWeek]="DayOfWeek.Monday"
        (dayClick)="dayClicks.push($event)"
        (eventClick)="eventClicks.push($event)"
        (rangeChange)="ranges.push($event)" />
    </div>
  `,
})
class KeyboardHostComponent {
  readonly DayOfWeek = DayOfWeek;
  readonly month = signal(DECEMBER);
  readonly dir = signal<string | null>(null);
  readonly weeks = signal<WeeksMode>(WeeksMode.Fixed);
  readonly events = signal<CalendarEvent[]>([]);
  readonly ranges: VisibleRange[] = [];
  readonly dayClicks: CalendarDayClick[] = [];
  readonly eventClicks: CalendarEventClick[] = [];
  readonly calendar = viewChild.required(MonthCalendarComponent);
}

function createHost(): ComponentFixture<KeyboardHostComponent> {
  return TestBed.createComponent(KeyboardHostComponent);
}

async function settle(fixture: ComponentFixture<unknown>): Promise<void> {
  fixture.detectChanges();
  await fixture.whenStable();
}

function cell(fixture: ComponentFixture<unknown>, date: string): HTMLElement {
  return fixture.nativeElement.querySelector(`[data-date="${date}"]`) as HTMLElement;
}

/** Focuses the single tabbable gridcell, as a keyboard user arriving in the grid would. */
async function focusGrid(fixture: ComponentFixture<unknown>): Promise<void> {
  await settle(fixture);
  (fixture.nativeElement.querySelector('[role="gridcell"][tabindex="0"]') as HTMLElement).focus();
}

/** Dispatches a keydown on the focused element, like the browser does, then lets Angular settle. */
async function press(fixture: ComponentFixture<unknown>, key: string): Promise<KeyboardEvent> {
  const target = document.activeElement;
  if (!target) {
    throw new Error('no element has focus');
  }
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
  target.dispatchEvent(event);
  await settle(fixture);
  return event;
}

/** Exactly one gridcell is in the tab order, it carries the focused marker, and DOM focus is on it. */
function expectFocusOn(fixture: ComponentFixture<unknown>, date: string): void {
  const tabbable = fixture.nativeElement.querySelectorAll('[role="gridcell"][tabindex="0"]');
  expect(tabbable).toHaveLength(1);
  expect(tabbable[0].getAttribute('data-date')).toBe(date);
  expect(tabbable[0].hasAttribute('data-focused')).toBe(true);
  expect(document.activeElement).toBe(cell(fixture, date));
}

describe('MonthCalendarComponent keyboard', () => {
  beforeEach(() => {
    clockNow = TODAY;
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        { provide: CALENDAR_CLOCK, useValue: () => clockNow },
        { provide: LOCALE_ID, useValue: 'en-US' },
      ],
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('arrow, home, end and page keys (AC 12)', () => {
    it('ArrowLeft moves focus to the previous day', async () => {
      const fixture = createHost();
      await focusGrid(fixture);

      await press(fixture, KeyboardKey.ArrowLeft);

      expectFocusOn(fixture, '2026-12-14');
    });

    it('ArrowRight moves focus to the next day', async () => {
      const fixture = createHost();
      await focusGrid(fixture);

      await press(fixture, KeyboardKey.ArrowRight);

      expectFocusOn(fixture, '2026-12-16');
    });

    it('ArrowUp moves focus one week back', async () => {
      const fixture = createHost();
      await focusGrid(fixture);

      await press(fixture, KeyboardKey.ArrowUp);

      expectFocusOn(fixture, '2026-12-08');
    });

    it('ArrowDown moves focus one week forward', async () => {
      const fixture = createHost();
      await focusGrid(fixture);

      await press(fixture, KeyboardKey.ArrowDown);

      expectFocusOn(fixture, '2026-12-22');
    });

    it('Home moves focus to the first day of the week and End to the last', async () => {
      const fixture = createHost();
      await focusGrid(fixture);

      await press(fixture, KeyboardKey.Home);
      expectFocusOn(fixture, '2026-12-14');

      await press(fixture, KeyboardKey.End);
      expectFocusOn(fixture, '2026-12-20');
    });

    it('PageUp moves focus to the same day in the previous month and switches the month', async () => {
      const fixture = createHost();
      await focusGrid(fixture);

      await press(fixture, KeyboardKey.PageUp);

      expectFocusOn(fixture, '2026-11-15');
      expect(fixture.componentInstance.calendar().viewDate().toISOString()).toBe('2026-11-14T23:00:00.000Z');
    });

    it('PageDown on 2027-01-31 focuses 2027-02-28, sets viewDate to February and emits rangeChange once', async () => {
      clockNow = new Date('2027-01-31T12:00:00Z');
      const fixture = createHost();
      fixture.componentInstance.month.set(JANUARY);
      await focusGrid(fixture);
      expectFocusOn(fixture, '2027-01-31');
      const rangesBefore = fixture.componentInstance.ranges.length;

      await press(fixture, KeyboardKey.PageDown);

      expectFocusOn(fixture, '2027-02-28');
      expect(fixture.componentInstance.month().toISOString()).toBe('2027-02-27T23:00:00.000Z');
      expect(fixture.componentInstance.ranges.length - rangesBefore).toBe(1);
      expect(fixture.componentInstance.ranges.at(-1)?.start).toBe('2027-02-01');
    });

    it('moves focus into the next month when arrowing past the last visible day', async () => {
      clockNow = new Date('2026-12-28T12:00:00Z');
      const fixture = createHost();
      fixture.componentInstance.weeks.set(WeeksMode.Auto);
      await focusGrid(fixture);
      const rangesBefore = fixture.componentInstance.ranges.length;

      await press(fixture, KeyboardKey.ArrowDown);

      expectFocusOn(fixture, '2027-01-04');
      expect(fixture.componentInstance.month().toISOString()).toBe('2027-01-03T23:00:00.000Z');
      expect(fixture.componentInstance.ranges.length - rangesBefore).toBe(1);
    });

    it('resets focus to the 1st when the month changes without a keyboard move', async () => {
      const fixture = createHost();
      await focusGrid(fixture);

      (fixture.nativeElement.querySelector('.pt-month-calendar__next') as HTMLButtonElement).click();
      await settle(fixture);

      const tabbable = fixture.nativeElement.querySelectorAll('[role="gridcell"][tabindex="0"]');
      expect(tabbable).toHaveLength(1);
      expect(tabbable[0].getAttribute('data-date')).toBe('2027-01-01');
    });

    it('starts on the 1st when today is not in the shown month', async () => {
      const fixture = createHost();
      fixture.componentInstance.month.set(JANUARY);
      await settle(fixture);

      expect(cell(fixture, '2027-01-01').getAttribute('tabindex')).toBe('0');
      expect(cell(fixture, '2027-01-01').hasAttribute('data-focused')).toBe(true);
    });

    it('ignores keys that are not navigation keys', async () => {
      const fixture = createHost();
      await focusGrid(fixture);

      const event = await press(fixture, 'a');

      expect(event.defaultPrevented).toBe(false);
      expectFocusOn(fixture, '2026-12-15');
    });
  });

  describe('rtl', () => {
    it('ArrowLeft moves focus to the next day inside a dir="rtl" ancestor', async () => {
      const fixture = createHost();
      fixture.componentInstance.dir.set('rtl');
      await focusGrid(fixture);

      await press(fixture, KeyboardKey.ArrowLeft);

      expectFocusOn(fixture, '2026-12-16');
    });
  });

  describe('activation (Enter / Space)', () => {
    it('Enter on a focused gridcell emits dayClick', async () => {
      const fixture = createHost();
      await focusGrid(fixture);

      const event = await press(fixture, KeyboardKey.Enter);

      expect(event.defaultPrevented).toBe(true);
      expect(fixture.componentInstance.dayClicks.map((click) => click.day.date)).toEqual(['2026-12-15']);
      expect(fixture.componentInstance.eventClicks).toHaveLength(0);
    });

    it('Space on a focused gridcell emits dayClick and prevents page scroll', async () => {
      const fixture = createHost();
      await focusGrid(fixture);

      const event = await press(fixture, KeyboardKey.Space);

      expect(event.defaultPrevented).toBe(true);
      expect(fixture.componentInstance.dayClicks.map((click) => click.day.date)).toEqual(['2026-12-15']);
    });

    it('Enter on a focused event emits eventClick and no dayClick', async () => {
      const fixture = createHost();
      fixture.componentInstance.events.set([
        { id: 1, title: 'Standup', start: '2026-12-15T09:00:00', end: '2026-12-15T09:30:00' },
      ]);
      await focusGrid(fixture);

      const event = cell(fixture, '2026-12-15').querySelector('.pt-month-calendar__event') as HTMLElement;
      expect(event.getAttribute('tabindex')).toBe('0');
      event.focus();
      await press(fixture, KeyboardKey.Enter);

      expect(fixture.componentInstance.eventClicks.map((click) => click.event.id)).toEqual([1]);
      expect(fixture.componentInstance.dayClicks).toHaveLength(0);
    });

    it('Space on a focused event emits eventClick and no dayClick', async () => {
      const fixture = createHost();
      fixture.componentInstance.events.set([
        { id: 1, title: 'Standup', start: '2026-12-15T09:00:00', end: '2026-12-15T09:30:00' },
      ]);
      await focusGrid(fixture);

      (cell(fixture, '2026-12-15').querySelector('.pt-month-calendar__event') as HTMLElement).focus();
      await press(fixture, KeyboardKey.Space);

      expect(fixture.componentInstance.eventClicks).toHaveLength(1);
      expect(fixture.componentInstance.dayClicks).toHaveLength(0);
    });
  });

  describe('aria', () => {
    it('gridcell aria-label is the i18n dayLabel for the formatted date and event count', async () => {
      const fixture = createHost();
      fixture.componentInstance.events.set([
        { id: 1, title: 'Standup', start: '2026-12-15T09:00:00', end: '2026-12-15T09:30:00' },
      ]);
      await settle(fixture);

      expect(cell(fixture, '2026-12-15').getAttribute('aria-label')).toBe(
        CALENDAR_I18N_EN.dayLabel(formatDayLabelDate('2026-12-15', 'en-US'), 1),
      );
      expect(cell(fixture, '2026-12-14').getAttribute('aria-label')).toBe(
        CALENDAR_I18N_EN.dayLabel(formatDayLabelDate('2026-12-14', 'en-US'), 0),
      );
    });

    it('marks only today with aria-current="date"', async () => {
      const fixture = createHost();
      await settle(fixture);

      expect(cell(fixture, '2026-12-15').getAttribute('aria-current')).toBe('date');
      expect(cell(fixture, '2026-12-14').hasAttribute('aria-current')).toBe(false);
    });

    it('labels the toolbar buttons from the i18n dictionary', async () => {
      const fixture = createHost();
      await settle(fixture);
      const root: HTMLElement = fixture.nativeElement;

      expect(root.querySelector('.pt-month-calendar__prev')?.getAttribute('aria-label')).toBe(CALENDAR_I18N_EN.previousMonth);
      expect(root.querySelector('.pt-month-calendar__next')?.getAttribute('aria-label')).toBe(CALENDAR_I18N_EN.nextMonth);
      expect(root.querySelector('.pt-month-calendar__today')?.getAttribute('aria-label')).toBe(CALENDAR_I18N_EN.today);
    });
  });
});
