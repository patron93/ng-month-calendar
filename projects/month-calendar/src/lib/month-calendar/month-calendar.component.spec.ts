import { Component, LOCALE_ID, provideZonelessChangeDetection, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CALENDAR_CLOCK } from '../clock';
import { CalendarEvent, DayOfWeek, OverflowMode, VisibleRange, WeeksMode } from '../engine';
import { CALENDAR_I18N_PL, provideCalendarI18n } from '../i18n';
import { MonthCalendarComponent } from './month-calendar.component';

const NOW = new Date('2026-12-04T12:00:00Z');
const DECEMBER = new Date('2026-12-15T12:00:00Z');

function create(inputs: Record<string, unknown> = {}): ComponentFixture<MonthCalendarComponent> {
  const fixture = TestBed.createComponent(MonthCalendarComponent);
  const values = {
    locale: 'en-US',
    firstDayOfWeek: DayOfWeek.Monday,
    timeZone: 'Europe/Warsaw',
    viewDate: DECEMBER,
    ...inputs,
  };
  for (const [name, value] of Object.entries(values)) {
    fixture.componentRef.setInput(name, value);
  }
  return fixture;
}

async function settle(fixture: ComponentFixture<unknown>): Promise<void> {
  fixture.detectChanges();
  await fixture.whenStable();
}

function cell(fixture: ComponentFixture<unknown>, date: string): HTMLElement {
  return fixture.nativeElement.querySelector(`[data-date="${date}"]`) as HTMLElement;
}

function timedEvent(id: number, title: string, start: string, end = start): CalendarEvent {
  return { id, title, start, end };
}

/** Five single-day events on 2026-12-10, ids 1..5 in display order. */
function fiveEventsOnDecember10(): CalendarEvent[] {
  return [1, 2, 3, 4, 5].map((id) =>
    timedEvent(id, `Event ${id}`, `2026-12-10T${String(8 + id).padStart(2, '0')}:00:00`, `2026-12-10T${String(8 + id).padStart(2, '0')}:30:00`),
  );
}

describe('MonthCalendarComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        { provide: CALENDAR_CLOCK, useValue: () => NOW },
        { provide: LOCALE_ID, useValue: 'en-US' },
      ],
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('grid', () => {
    it('renders 42 gridcells in 6 rows for fixed weeks, starting on Monday 2026-11-30', async () => {
      const fixture = create();
      await settle(fixture);

      const days = fixture.nativeElement.querySelectorAll('[role="gridcell"]');
      expect(days).toHaveLength(42);
      expect(fixture.nativeElement.querySelectorAll('.pt-month-calendar__week')).toHaveLength(6);
      expect(days[0].getAttribute('data-date')).toBe('2026-11-30');
      expect(fixture.nativeElement.querySelector('[role="grid"]').getAttribute('aria-label')).toBe('December 2026');
    });

    it('renders 5 rows (35 gridcells) for auto weeks', async () => {
      const fixture = create({ weeks: WeeksMode.Auto });
      await settle(fixture);

      expect(fixture.nativeElement.querySelectorAll('.pt-month-calendar__week')).toHaveLength(5);
      expect(fixture.nativeElement.querySelectorAll('[role="gridcell"]')).toHaveLength(35);
    });

    it('marks today, weekend and adjacent-month cells with presence-only data attributes', async () => {
      const fixture = create();
      await settle(fixture);

      expect(cell(fixture, '2026-12-04').hasAttribute('data-today')).toBe(true);
      expect(cell(fixture, '2026-12-05').hasAttribute('data-weekend')).toBe(true);
      expect(cell(fixture, '2026-12-07').hasAttribute('data-weekend')).toBe(false);
      expect(cell(fixture, '2026-11-30').hasAttribute('data-outside')).toBe(true);
      expect(cell(fixture, '2026-12-01').hasAttribute('data-outside')).toBe(false);
      expect(cell(fixture, '2026-12-04').hasAttribute('data-outside')).toBe(false);
    });

    it('renders the loading overlay and aria-busy while loading', async () => {
      const fixture = create({ isLoading: true });
      await settle(fixture);

      expect(fixture.nativeElement.querySelector('[role="grid"]').getAttribute('aria-busy')).toBe('true');
      expect(fixture.nativeElement.querySelector('.pt-month-calendar__loading').textContent.trim()).toBe('Loading…');
    });

    it('omits the loading overlay and aria-busy when isLoading is false', async () => {
      const fixture = create({ isLoading: false });
      await settle(fixture);

      expect(fixture.nativeElement.querySelector('[role="grid"]').hasAttribute('aria-busy')).toBe(false);
      expect(fixture.nativeElement.querySelector('.pt-month-calendar__loading')).toBeNull();
    });
  });

  describe('overflow (AC 6, 7)', () => {
    it('shows 3 events and "+2 more" for a day with 5 events, and emits moreClick without dayClick', async () => {
      const fixture = create({ events: fiveEventsOnDecember10() });
      await settle(fixture);

      const day = cell(fixture, '2026-12-10');
      expect(day.querySelectorAll('.pt-month-calendar__event')).toHaveLength(3);
      const more = day.querySelector('.pt-month-calendar__more') as HTMLButtonElement;
      expect(more.textContent?.trim()).toBe('+2 more');

      const moreSpy = vi.fn();
      const daySpy = vi.fn();
      fixture.componentInstance.moreClick.subscribe(moreSpy);
      fixture.componentInstance.dayClick.subscribe(daySpy);

      more.click();

      expect(moreSpy).toHaveBeenCalledTimes(1);
      const payload = moreSpy.mock.calls[0][0];
      expect(payload.day.date).toBe('2026-12-10');
      expect(payload.hidden.map((event: CalendarEvent) => event.id)).toEqual([4, 5]);
      expect(daySpy).not.toHaveBeenCalled();
    });

    it.each([OverflowMode.Scroll, OverflowMode.Expand])('shows all 5 events and no "+N" link for overflow %s', async (overflow) => {
      const fixture = create({ events: fiveEventsOnDecember10(), overflow });
      await settle(fixture);

      expect(cell(fixture, '2026-12-10').querySelectorAll('.pt-month-calendar__event')).toHaveLength(5);
      expect(fixture.nativeElement.querySelector('.pt-month-calendar__more')).toBeNull();
      expect(fixture.nativeElement.classList.contains(`pt-month-calendar_overflow-${overflow}`)).toBe(true);
    });

    it.each([OverflowMode.More, OverflowMode.Scroll, OverflowMode.Expand])(
      'host carries only the pt-month-calendar_overflow-%s modifier for that mode',
      async (overflow) => {
        const fixture = create({ events: fiveEventsOnDecember10(), overflow });
        await settle(fixture);

        const host: HTMLElement = fixture.nativeElement;
        expect(host.classList.contains('pt-month-calendar')).toBe(true);
        for (const mode of [OverflowMode.More, OverflowMode.Scroll, OverflowMode.Expand]) {
          expect(host.classList.contains(`pt-month-calendar_overflow-${mode}`)).toBe(mode === overflow);
        }
      },
    );
  });

  describe('navigation and rangeChange (AC 11)', () => {
    it('emits rangeChange exactly once on init with the rendered range', async () => {
      const fixture = create();
      const ranges: { start: string; end: string }[] = [];
      fixture.componentInstance.rangeChange.subscribe((range) => ranges.push(range));

      await settle(fixture);
      await settle(fixture);

      expect(ranges).toHaveLength(1);
      expect(ranges[0].start).toBe('2026-11-30');
      expect(ranges[0].end).toBe('2027-01-10');
    });

    it('next() updates the model once and emits the new range once', async () => {
      const fixture = TestBed.createComponent(HostComponent);
      await settle(fixture);
      const component = fixture.componentInstance.calendar();

      component.next();
      await fixture.whenStable();

      expect(fixture.componentInstance.changes).toHaveLength(1);
      expect(component.viewDate().toISOString()).toBe('2027-01-14T23:00:00.000Z');
      expect(fixture.componentInstance.ranges).toHaveLength(2);
      expect(fixture.componentInstance.ranges[1]).toMatchObject({ start: '2026-12-28', end: '2027-02-07' });
    });

    it('the next button updates the model and emits the new range once', async () => {
      const fixture = create();
      const ranges: { start: string; end: string }[] = [];
      fixture.componentInstance.rangeChange.subscribe((range) => ranges.push(range));
      await settle(fixture);

      (fixture.nativeElement.querySelector('.pt-month-calendar__next') as HTMLButtonElement).click();
      await fixture.whenStable();

      expect(ranges).toHaveLength(2);
      expect(ranges[1].start).toBe('2026-12-28');
    });

    it('a viewDate set from a bound host updates the model and emits the new range once; a no-op render does not emit', async () => {
      const fixture = TestBed.createComponent(HostComponent);
      fixture.detectChanges();
      await fixture.whenStable();
      expect(fixture.componentInstance.ranges).toHaveLength(1);

      fixture.componentInstance.month.set(new Date('2027-01-15T12:00:00Z'));
      await fixture.whenStable();

      expect(fixture.componentInstance.calendar().viewDate().toISOString()).toBe('2027-01-15T12:00:00.000Z');
      expect(fixture.componentInstance.ranges).toHaveLength(2);
      expect(fixture.componentInstance.ranges[1].start).toBe('2026-12-28');

      fixture.detectChanges();
      await fixture.whenStable();
      expect(fixture.componentInstance.ranges).toHaveLength(2);
    });

    it('today() moves viewDate to the start of today in the time zone', async () => {
      const fixture = create({ viewDate: new Date('2027-03-01T12:00:00Z') });
      await settle(fixture);

      fixture.componentInstance.today();
      await fixture.whenStable();

      expect(fixture.componentInstance.viewDate().toISOString()).toBe('2026-12-03T23:00:00.000Z');
    });
  });

  describe('i18n (AC 13)', () => {
    beforeEach(() => {
      TestBed.configureTestingModule({ providers: [provideCalendarI18n(CALENDAR_I18N_PL)] });
    });

    it('applies input overrides over provider values and re-renders when the input is swapped', async () => {
      const fixture = create({
        events: fiveEventsOnDecember10(),
        i18n: { today: 'Heute', more: (count: number) => `${count} mehr` },
      });
      await settle(fixture);

      const today = fixture.nativeElement.querySelector('.pt-month-calendar__today') as HTMLElement;
      const previous = fixture.nativeElement.querySelector('.pt-month-calendar__prev') as HTMLElement;
      expect(today.textContent?.trim()).toBe('Heute');
      expect(previous.getAttribute('aria-label')).toBe('Poprzedni miesiąc');
      expect(cell(fixture, '2026-12-10').querySelector('.pt-month-calendar__more')?.textContent?.trim()).toBe('2 mehr');

      fixture.componentRef.setInput('i18n', { more: (count: number) => `${count} weitere` });
      await settle(fixture);

      expect(today.textContent?.trim()).toBe('Dziś');
      expect(cell(fixture, '2026-12-10').querySelector('.pt-month-calendar__more')?.textContent?.trim()).toBe('2 weitere');
    });
  });

  describe('styling hooks (AC 14)', () => {
    it('sets the event color inline on its element only and applies dayClass, eventClass and cssClass', async () => {
      const events: CalendarEvent[] = [
        { id: 1, title: 'Red', start: '2026-12-10T09:00:00', end: '2026-12-10T10:00:00', color: '#ff0000', cssClass: 'custom' },
      ];
      const fixture = create({
        events,
        dayClass: (day: { date: string }) => (day.date === '2026-12-25' ? 'holiday' : null),
        eventClass: () => ['vip'],
      });
      await settle(fixture);

      const root: HTMLElement = fixture.nativeElement;
      const event = root.querySelector('.pt-month-calendar__event') as HTMLElement;
      expect(event.style.getPropertyValue('--pt-month-calendar-event-bg')).toBe('#ff0000');
      const colored = Array.from(root.querySelectorAll<HTMLElement>('*')).filter(
        (element) => element.style.getPropertyValue('--pt-month-calendar-event-bg') !== '',
      );
      expect(colored).toEqual([event]);
      expect(event.classList.contains('custom')).toBe(true);
      expect(event.classList.contains('vip')).toBe(true);
      expect(cell(fixture, '2026-12-25').classList.contains('holiday')).toBe(true);
      expect(event.classList.contains('pt-month-calendar__event')).toBe(true);
      expect(event.classList.contains('pt-month-calendar__event_timed')).toBe(true);
      expect(cell(fixture, '2026-12-25').classList.contains('pt-month-calendar__day')).toBe(true);
    });
  });

  describe('rendering', () => {
    it('renders a single-day timed event as dot, time and title', async () => {
      const fixture = create({ events: [timedEvent(1, 'Standup', '2026-12-10T09:00:00', '2026-12-10T09:30:00')] });
      await settle(fixture);

      const event = cell(fixture, '2026-12-10').querySelector('.pt-month-calendar__event_timed') as HTMLElement;
      expect(event.querySelector('.pt-month-calendar__event-dot')).not.toBeNull();
      expect(event.querySelector('.pt-month-calendar__event-time')?.textContent).toContain('9:00');
      expect(event.querySelector('.pt-month-calendar__event-title')?.textContent?.trim()).toBe('Standup');
      expect(event.getAttribute('aria-label')).toContain('Standup');
    });

    it('renders all-day and multi-day events as bars spanning their columns', async () => {
      const events: CalendarEvent[] = [
        { id: 1, title: 'Holiday', start: '2026-12-07', end: '2026-12-09', isAllDay: true },
        { id: 2, title: 'Night', start: '2026-12-14T22:00:00', end: '2026-12-15T02:00:00' },
      ];
      const fixture = create({ events });
      await settle(fixture);

      const holiday = cell(fixture, '2026-12-07').querySelector('.pt-month-calendar__event_bar') as HTMLElement;
      expect(holiday.style.getPropertyValue('--_pt-month-calendar-span')).toBe('3');
      expect(holiday.hasAttribute('data-all-day')).toBe(true);
      expect(holiday.hasAttribute('data-continues-before')).toBe(false);

      const night = cell(fixture, '2026-12-14').querySelector('.pt-month-calendar__event_bar') as HTMLElement;
      expect(night.style.getPropertyValue('--_pt-month-calendar-span')).toBe('2');
      expect(night.querySelector('.pt-month-calendar__event-dot')).toBeNull();
    });
  });

  describe('invalid events (AC 16)', () => {
    it('skips an event with end before start and warns once across change detection runs', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      const fixture = create({
        events: [
          timedEvent(1, 'Broken', '2026-12-10T10:00:00', '2026-12-10T09:00:00'),
          timedEvent(2, 'Fine', '2026-12-11T10:00:00', '2026-12-11T11:00:00'),
        ],
      });
      await settle(fixture);
      await settle(fixture);

      const root: HTMLElement = fixture.nativeElement;
      expect(root.textContent).not.toContain('Broken');
      expect(root.textContent).toContain('Fine');
      const ours = warn.mock.calls.filter((args) => String(args[0]).startsWith('[pt-month-calendar]'));
      expect(ours).toEqual([['[pt-month-calendar] Skipped event "1": end-before-start.']]);
    });
  });
});

@Component({
  imports: [MonthCalendarComponent],
  template: `
    <pt-month-calendar
      [(viewDate)]="month"
      locale="en-US"
      timeZone="Europe/Warsaw"
      [firstDayOfWeek]="DayOfWeek.Monday"
      (rangeChange)="ranges.push($event)"
      (viewDateChange)="changes.push($event)" />
  `,
})
class HostComponent {
  readonly DayOfWeek = DayOfWeek;
  readonly month = signal(DECEMBER);
  readonly ranges: VisibleRange[] = [];
  readonly changes: Date[] = [];
  readonly calendar = viewChild.required(MonthCalendarComponent);
}
