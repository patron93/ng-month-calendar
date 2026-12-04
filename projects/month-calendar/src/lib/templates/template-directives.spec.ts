import { Component, LOCALE_ID, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CALENDAR_CLOCK } from '../clock';
import { CalendarEvent } from '../engine';
import { MonthCalendarComponent } from '../component/month-calendar.component';
import {
  CalDayDirective,
  CalDayNumberDirective,
  CalEventDirective,
  CalLoadingDirective,
  CalMoreDirective,
  CalToolbarDirective,
  CalWeekdayHeaderDirective,
} from './template-directives';

interface Booking {
  kind: string;
}

const NOW = new Date('2026-12-04T12:00:00Z');

/** Five single-day events on 2026-12-10 with typed payloads. */
function bookingsOnDecember10(): CalendarEvent<Booking>[] {
  return [1, 2, 3, 4, 5].map((id) => ({
    id,
    title: `Booking ${id}`,
    start: `2026-12-10T${String(8 + id).padStart(2, '0')}:00:00`,
    end: `2026-12-10T${String(8 + id).padStart(2, '0')}:30:00`,
    data: { kind: id % 2 === 0 ? 'vip' : 'std' },
  }));
}

/** Hosts day-level parts: `calDay` replaces the whole cell, so it is tested alone. */
@Component({
  imports: [
    MonthCalendarComponent,
    CalToolbarDirective,
    CalWeekdayHeaderDirective,
    CalDayDirective,
    CalLoadingDirective,
  ],
  template: `
    <cal-month-calendar
      [(viewDate)]="viewDate"
      [loading]="true"
      locale="en-US"
      timeZone="Europe/Warsaw"
      [firstDayOfWeek]="1"
      [events]="events">
      <ng-template calToolbar let-info let-prev="prev" let-i18n="i18n">
        <span class="custom-toolbar">{{ info.title }} | {{ info.range.start }} | {{ i18n.today }}</span>
        <button type="button" class="custom-prev" (click)="prev()">back</button>
      </ng-template>
      <ng-template calWeekdayHeader let-weekday let-index="index">
        <span class="custom-weekday">{{ index }}:{{ weekday.long }}</span>
      </ng-template>
      <ng-template calDay [calDayOf]="events" let-day let-layout="layout" let-focused="focused">
        <span class="custom-day">{{ day.day }}:{{ layout.events.length }}:{{ focused }}</span>
      </ng-template>
      <ng-template calLoading let-i18n="i18n">
        <span class="custom-loading">Custom {{ i18n.loading }}</span>
      </ng-template>
    </cal-month-calendar>
  `,
})
class DayPartsHostComponent {
  readonly viewDate = signal(new Date('2026-12-15T12:00:00Z'));
  readonly events = bookingsOnDecember10();
}

/** Hosts event-level parts inside the default day cell. */
@Component({
  imports: [MonthCalendarComponent, CalDayNumberDirective, CalEventDirective, CalMoreDirective],
  template: `
    <cal-month-calendar
      [viewDate]="viewDate()"
      locale="en-US"
      timeZone="Europe/Warsaw"
      [firstDayOfWeek]="1"
      [events]="events">
      <ng-template calDayNumber let-day let-label="label">
        <b class="custom-number" [attr.data-date]="day.date">#{{ label }}</b>
      </ng-template>
      <ng-template calEvent [calEventOf]="events" let-event let-position="position" let-day="day" let-time="timeLabel">
        <i class="custom-event" [attr.data-position]="position">{{ event.title }} {{ event.data?.kind }} {{ time }} {{ day.date }}</i>
      </ng-template>
      <ng-template calMore [calMoreOf]="events" let-count="count" let-day="day" let-hidden="hidden">
        <em class="custom-more">{{ count }} hidden on {{ day.date }}: {{ hidden.length }}</em>
      </ng-template>
    </cal-month-calendar>
  `,
})
class EventPartsHostComponent {
  readonly viewDate = signal(new Date('2026-12-15T12:00:00Z'));
  readonly events = bookingsOnDecember10();
}

function cell(fixture: ComponentFixture<unknown>, date: string): HTMLElement {
  return fixture.nativeElement.querySelector(`[data-date="${date}"]`) as HTMLElement;
}

async function settle(fixture: ComponentFixture<unknown>): Promise<void> {
  fixture.detectChanges();
  await fixture.whenStable();
}

describe('template directives', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        { provide: CALENDAR_CLOCK, useValue: () => NOW },
        { provide: LOCALE_ID, useValue: 'en-US' },
      ],
    });
  });

  describe('day-level parts', () => {
    it('calToolbar renders typed context and its prev callback; default toolbar content is absent', async () => {
      const fixture = TestBed.createComponent(DayPartsHostComponent);
      await settle(fixture);

      const root: HTMLElement = fixture.nativeElement;
      expect(root.querySelector('.custom-toolbar')?.textContent).toBe('December 2026 | 2026-11-30 | Today');
      expect(root.querySelector('.cal-month__toolbar')).not.toBeNull();
      expect(root.querySelector('.cal-month__title')).toBeNull();
      expect(root.querySelector('.cal-month__today')).toBeNull();

      (root.querySelector('.custom-prev') as HTMLButtonElement).click();
      await fixture.whenStable();
      expect(root.querySelector('.custom-toolbar')?.textContent).toContain('November 2026');
    });

    it('calWeekdayHeader renders typed context per column; default names are absent', async () => {
      const fixture = TestBed.createComponent(DayPartsHostComponent);
      await settle(fixture);

      const headers = fixture.nativeElement.querySelectorAll('[role="columnheader"]');
      expect(headers).toHaveLength(7);
      expect(headers[0].querySelector('.custom-weekday')?.textContent).toBe('0:Monday');
      expect(headers[6].querySelector('.custom-weekday')?.textContent).toBe('6:Sunday');
      expect(headers[0].textContent?.trim()).toBe('0:Monday');
    });

    it('calDay renders typed context (day, layout, focused); the default cell content is absent', async () => {
      const fixture = TestBed.createComponent(DayPartsHostComponent);
      await settle(fixture);

      const day = cell(fixture, '2026-12-10');
      expect(day.querySelector('.custom-day')?.textContent).toBe('10:5:false');
      expect(day.querySelector('.cal-month__event')).toBeNull();
      expect(day.querySelector('.cal-month__day-number')).toBeNull();
      expect(day.getAttribute('role')).toBe('gridcell');
    });

    it('calLoading renders typed context; the default loading text is absent', async () => {
      const fixture = TestBed.createComponent(DayPartsHostComponent);
      await settle(fixture);

      const overlay = fixture.nativeElement.querySelector('.cal-month__loading') as HTMLElement;
      expect(overlay.querySelector('.custom-loading')?.textContent).toBe('Custom Loading…');
      expect(overlay.textContent?.trim()).toBe('Custom Loading…');
    });
  });

  describe('event-level parts', () => {
    it('calDayNumber renders typed context; the default number is absent, the wrapper stays', async () => {
      const fixture = TestBed.createComponent(EventPartsHostComponent);
      await settle(fixture);

      const day = cell(fixture, '2026-12-10');
      const wrapper = day.querySelector('.cal-month__day-number') as HTMLElement;
      expect(wrapper).not.toBeNull();
      expect(wrapper.textContent?.trim()).toBe('#10');
      expect(day.querySelector('.custom-number')?.getAttribute('data-date')).toBe('2026-12-10');
    });

    it('calEvent renders typed context per placement; default event markup is absent, the wrapper stays', async () => {
      const fixture = TestBed.createComponent(EventPartsHostComponent);
      await settle(fixture);

      const day = cell(fixture, '2026-12-10');
      const wrappers = day.querySelectorAll('.cal-month__event');
      expect(wrappers).toHaveLength(3);
      expect(day.querySelectorAll('.custom-event')).toHaveLength(3);
      expect(day.querySelector('.cal-month__event-title')).toBeNull();
      expect(day.querySelector('.cal-month__event-dot')).toBeNull();

      const first = wrappers[0].querySelector('.custom-event') as HTMLElement;
      expect(first.getAttribute('data-position')).toBe('single');
      expect(first.textContent).toContain('Booking 1 std 9:00');
      expect(first.textContent).toContain('2026-12-10');
    });

    it('calMore renders typed context with the hidden events; the default "+N more" text is absent', async () => {
      const fixture = TestBed.createComponent(EventPartsHostComponent);
      await settle(fixture);

      const more = cell(fixture, '2026-12-10').querySelector('.cal-month__more') as HTMLButtonElement;
      expect(more).not.toBeNull();
      expect(more.querySelector('.custom-more')?.textContent).toBe('2 hidden on 2026-12-10: 2');
      expect(more.textContent?.trim()).toBe('2 hidden on 2026-12-10: 2');
    });
  });

  it('exports the seven directives with ngTemplateContextGuard', () => {
    for (const directive of [
      CalToolbarDirective,
      CalWeekdayHeaderDirective,
      CalDayDirective,
      CalDayNumberDirective,
      CalEventDirective,
      CalMoreDirective,
      CalLoadingDirective,
    ]) {
      expect(typeof (directive as unknown as { ngTemplateContextGuard: unknown }).ngTemplateContextGuard).toBe(
        'function',
      );
    }
  });
});
