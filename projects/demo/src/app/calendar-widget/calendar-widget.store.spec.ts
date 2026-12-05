import { ApplicationRef, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { CALENDAR_CLOCK, VisibleRange } from 'ng-month-calendar';

import { CALENDAR_WIDGET_API, CalendarWidgetApiMockService } from './api';
import { CalendarWidgetEventKind, CalendarWidgetTab } from './calendar-widget.models';
import { CalendarWidgetStore } from './calendar-widget.store';

const FIXED_NOW = '2026-12-04T10:00:00Z';

const DECEMBER_RANGE = {
  start: '2026-11-30',
  end: '2027-01-10',
  startInstant: new Date('2026-11-30T00:00:00Z'),
  endInstantExclusive: new Date('2027-01-11T00:00:00Z'),
} as VisibleRange;

describe('CalendarWidgetStore', () => {
  let store: CalendarWidgetStore;

  const loadDecember = async (): Promise<void> => {
    store.setRange(DECEMBER_RANGE);
    TestBed.tick();
    await TestBed.inject(ApplicationRef).whenStable();
    TestBed.tick();
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        CalendarWidgetStore,
        { provide: CALENDAR_WIDGET_API, useClass: CalendarWidgetApiMockService },
        { provide: CALENDAR_CLOCK, useValue: () => new Date(FIXED_NOW) },
      ],
    });
    store = TestBed.inject(CalendarWidgetStore);
  });

  it('starts at the clock date with no events and no selection', () => {
    expect(store.viewDate().getFullYear()).toBe(2026);
    expect(store.activeTab()).toBe(CalendarWidgetTab.All);
    expect(store.events()).toEqual([]);
    expect(store.listedEvents()).toEqual([]);
    expect(store.selectedDate()).toBeNull();
    expect(store.popoverDay().items).toEqual([]);
  });

  it('loads events for the visible range through the API', async () => {
    await loadDecember();

    expect(store.events().length).toBeGreaterThan(0);
    expect(store.events().some(event => event.start === '2026-12-25')).toBe(true);
  });

  it('lists only the shown month and filters by tab', async () => {
    await loadDecember();

    const isDecember = (start: unknown): boolean => String(start).startsWith('2026-12');

    expect(store.listedEvents().every(event => isDecember(event.start))).toBe(true);

    store.selectTab(CalendarWidgetTab.Holidays);

    expect(store.listedEvents().map(event => event.title))
      .toEqual(['Christmas Eve', 'Christmas Day', 'New Year\'s Eve']);
  });

  it('opens, toggles and closes the selected day', () => {
    store.openDay('2026-12-25');
    expect(store.selectedDate()).toBe('2026-12-25');

    store.toggleDay('2026-12-24');
    expect(store.selectedDate()).toBe('2026-12-24');

    store.toggleDay('2026-12-24');
    expect(store.selectedDate()).toBeNull();
  });

  it('describes the selected day for the popover', async () => {
    await loadDecember();
    store.openDay('2026-12-25');

    expect(store.popoverDay().items.map(event => event.title)).toContain('Christmas Day');
    expect(store.popoverDay().items.every(event => (
      event.data?.kind !== CalendarWidgetEventKind.Vacation
      && event.data?.kind !== CalendarWidgetEventKind.PlannedVacation
    ))).toBe(true);
  });

  it('closes the popover when the visible range changes', () => {
    store.openDay('2026-12-25');
    store.setRange(DECEMBER_RANGE);

    expect(store.selectedDate()).toBeNull();
    expect(store.range()).toBe(DECEMBER_RANGE);
  });
});
