import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import {
  CalendarWidgetEvent,
  CalendarWidgetEventKind,
  CalendarWidgetTab,
} from '../../calendar-widget.models';
import { CalendarWidgetEventsComponent } from './calendar-widget-events.component';

const EVENT: CalendarWidgetEvent = {
  id: 'holiday-2026-12-25',
  title: 'Christmas Day',
  start: '2026-12-25',
  data: { kind: CalendarWidgetEventKind.Holiday, subtitle: 'Holiday' },
};

describe('CalendarWidgetEventsComponent', () => {
  let fixture: ComponentFixture<CalendarWidgetEventsComponent>;
  let root: HTMLElement;

  const create = async (events: CalendarWidgetEvent[]): Promise<void> => {
    await TestBed.configureTestingModule({
      imports: [CalendarWidgetEventsComponent],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(CalendarWidgetEventsComponent);
    fixture.componentRef.setInput('events', events);
    fixture.componentRef.setInput('activeTab', CalendarWidgetTab.All);
    fixture.componentRef.setInput('locale', 'en-US');
    root = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  };

  it('renders a badge, title and subtitle per event', async () => {
    await create([EVENT]);

    expect(root.querySelector('.pt-calendar-widget-events__badge-month')?.textContent?.trim())
      .toBe('DEC');
    expect(root.querySelector('.pt-calendar-widget-events__badge-day')?.textContent?.trim())
      .toBe('25');
    expect(root.querySelector('.pt-calendar-widget-events__row-title')?.textContent?.trim())
      .toBe('Christmas Day');
    expect(root.querySelector('.pt-calendar-widget-events__row-sub')?.textContent?.trim())
      .toBe('Holiday');
  });

  it('shows the empty state without events', async () => {
    await create([]);

    expect(root.querySelector('.pt-calendar-widget-events__empty')?.textContent?.trim())
      .toBe('No events this month');
  });

  it('emits the selected tab and the date of a clicked event', async () => {
    await create([EVENT]);

    const tabs: CalendarWidgetTab[] = [];
    const dates: string[] = [];

    fixture.componentInstance.tabSelected.subscribe(tab => tabs.push(tab));
    fixture.componentInstance.eventSelected.subscribe(date => dates.push(date));

    root.querySelectorAll<HTMLElement>('[role="tab"]')[3].click();
    root.querySelector<HTMLElement>('.pt-calendar-widget-events__row')?.click();

    expect(tabs).toEqual([CalendarWidgetTab.Holidays]);
    expect(dates).toEqual(['2026-12-25']);
  });
});
