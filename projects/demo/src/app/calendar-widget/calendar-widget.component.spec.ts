import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CALENDAR_CLOCK, CALENDAR_I18N_EN, provideCalendarI18n } from 'ng-month-calendar';
import { calendarDictionary } from '../app.config';
import { monthEvents } from './calendar-widget.data';
import { CalendarWidgetComponent } from './calendar-widget.component';

const FIXED_NOW = '2026-12-04T10:00:00Z';

describe('CalendarWidgetComponent', () => {
  let fixture: ComponentFixture<CalendarWidgetComponent>;
  let root: HTMLElement;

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
    return [...root.querySelectorAll('.row-title')].map((el) => el.textContent?.trim() ?? '');
  }

  function tab(label: string): HTMLElement {
    const el = [...root.querySelectorAll<HTMLElement>('[role="tab"]')].find((t) => t.textContent?.trim() === label);
    if (!el) {
      throw new Error(`no tab ${label}`);
    }
    return el;
  }

  it('renders the title, weekday headers, month title and legend', () => {
    expect(root.querySelector('.title')?.textContent?.trim()).toBe('Calendar');
    const weekdays = [...root.querySelectorAll('.weekday')].map((el) => el.textContent?.trim());
    expect(weekdays).toEqual(['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']);
    expect(root.querySelector('.toolbar-title')?.textContent?.trim()).toBe('December 2026');
    expect(root.querySelectorAll('.legend-item').length).toBe(5);
  });

  it('marks today, vacation and planned days with hexagons', () => {
    expect(cell('2026-12-04').querySelector('.hex-today')).not.toBeNull();
    const events = monthEvents('2026-12');
    const vacation = events.find((event) => event.data?.kind === 'vacation');
    const planned = events.find((event) => event.data?.kind === 'planned-vacation');
    expect(cell(String(vacation?.start)).querySelector('.hex-vacation')).not.toBeNull();
    expect(cell(String(planned?.start)).querySelector('.hex-planned')).not.toBeNull();
    expect(cell(String(vacation?.start)).querySelector('.hex-planned')).toBeNull();
  });

  it('shows one dot per kind in event, learning, holiday order', () => {
    const events = monthEvents('2026-12');
    const dotsOf = (date: string): string[] =>
      [...cell(date).querySelectorAll('.dot')].map((el) => el.getAttribute('data-kind') ?? '');
    const holiday = dotsOf('2026-12-25');
    expect(holiday).toContain('holiday');
    expect(holiday[holiday.length - 1]).toBe('holiday');
    for (const event of events.filter((e) => e.data?.kind === 'event' || e.data?.kind === 'learning')) {
      const dots = dotsOf(String(event.start));
      expect(dots).toContain(event.data?.kind);
      expect(new Set(dots).size).toBe(dots.length);
      expect(dots).toEqual(['event', 'learning', 'holiday'].filter((kind) => dots.includes(kind)));
    }
  });

  it('lists the shown month sorted and filters by tab', async () => {
    const titles = rowTitles();
    expect(titles.length).toBeGreaterThan(0);
    const dates = [...root.querySelectorAll('.badge-day')].map((el) => Number(el.textContent));
    expect(dates).toEqual([...dates].sort((a, b) => a - b));
    expect(root.querySelector('.badge-month')?.textContent?.trim()).toBe('DEC');
    expect(tab('All').getAttribute('aria-selected')).toBe('true');

    await click(tab('Events'));
    const events = monthEvents('2026-12').filter((e) => e.data?.kind === 'event');
    expect(rowTitles().length).toBe(events.length);
    expect([...root.querySelectorAll('.row-sub')].every((el) => el.textContent?.startsWith('Event |'))).toBe(true);
    expect(tab('Events').getAttribute('aria-selected')).toBe('true');
    expect(tab('All').getAttribute('aria-selected')).toBe('false');

    await click(tab('Holidays'));
    expect(rowTitles()).toEqual(['Christmas Eve', 'Christmas Day', "New Year's Eve"]);

    await click(tab('L&D Events'));
    expect([...root.querySelectorAll('.row-sub')].every((el) => el.textContent?.startsWith('L&D Event |'))).toBe(true);
  });

  it('opens the popover for a clicked day, toggles it and closes on Escape', async () => {
    await click(cell('2026-12-25'));
    expect(fixture.componentInstance.selectedDate()).toBe('2026-12-25');
    const popover = root.querySelector<HTMLElement>('.popover');
    expect(popover?.getAttribute('role')).toBe('dialog');
    expect(popover?.textContent).toContain('Friday, December 25, 2026');
    expect(popover?.textContent).toContain('Christmas Day');

    await click(cell('2026-12-25'));
    expect(fixture.componentInstance.selectedDate()).toBeNull();

    await click(cell('2026-12-25'));
    await click(cell('2026-12-24'));
    expect(fixture.componentInstance.selectedDate()).toBe('2026-12-24');
    expect(root.querySelector('.popover')?.textContent).toContain('Christmas Eve');

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await settle();
    expect(fixture.componentInstance.selectedDate()).toBeNull();
    expect(root.querySelector('.popover')?.textContent?.trim()).toBe('');
  });

  it('closes the popover with the close button and reports empty days', async () => {
    const occupied = new Set(
      monthEvents('2026-12').flatMap((e) => [String(e.start).slice(0, 10)]).concat(['2026-12-24', '2026-12-25', '2026-12-31']),
    );
    const vacation = monthEvents('2026-12').filter((e) => e.data?.kind?.includes('vacation'));
    const blocked = (date: string): boolean =>
      occupied.has(date) || vacation.some((e) => String(e.start) <= date && date <= String(e.end));
    const empty = ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-05', '2026-12-06', '2026-12-13', '2026-12-20', '2026-12-27'].find(
      (date) => !blocked(date),
    ) as string;
    await click(cell(empty));
    expect(root.querySelector('.popover')?.textContent).toContain('No events');

    root.querySelector<HTMLButtonElement>('.pop-close')?.click();
    await settle();
    expect(fixture.componentInstance.selectedDate()).toBeNull();
  });

  it('shows vacation status in the popover', async () => {
    const vacation = monthEvents('2026-12').find((e) => e.data?.kind === 'vacation');
    await click(cell(String(vacation?.start)));
    expect(root.querySelector('.popover')?.textContent).toContain('Vacation');
  });

  it('moves to January 2027 and updates the list', async () => {
    const next = root.querySelectorAll<HTMLButtonElement>('.nav')[1];
    expect(next.getAttribute('aria-label')).toBe('Next month');
    next.click();
    await settle();
    expect(root.querySelector('.toolbar-title')?.textContent?.trim()).toBe('January 2027');
    await click(tab('Holidays'));
    expect(rowTitles()).toEqual(["New Year's Day"]);
    expect(root.querySelector('.badge-month')?.textContent?.trim()).toBe('JAN');
  });
});
