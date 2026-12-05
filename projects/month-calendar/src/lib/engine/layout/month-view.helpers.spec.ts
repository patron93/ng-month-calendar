import { CalendarEvent, InvalidEvent, InvalidReason } from '../events';
import { WeeksMode } from '../grid';
import {
  CreateMonthViewOptions,
  DayLayout,
  EventPosition,
  MonthView,
  MultiDayMode,
  OverflowMode,
  WeekLayout,
} from './layout.models';
import { createMonthView } from './month-view.helpers';

const NOW = new Date('2026-12-04T10:00:00Z');

function view(overrides: Partial<CreateMonthViewOptions> = {}): MonthView {
  return createMonthView({
    viewDate: new Date('2026-12-15T12:00:00Z'),
    events: [],
    timeZone: 'UTC',
    locale: 'en-US',
    firstDayOfWeek: 1,
    now: NOW,
    ...overrides,
  });
}

function dayLayout(result: MonthView, date: string): DayLayout {
  const found = result.weeks
    .flatMap((week: WeekLayout) => week.days)
    .find((day) => day.day.date === date);
  if (!found) {
    throw new Error(`No day ${date} in the grid`);
  }
  return found;
}

function eventIdsOn(result: MonthView, date: string): (string | number)[] {
  return dayLayout(result, date).events.map((placement) => placement.event.id);
}

describe('createMonthView', () => {
  it('uses fixed six rows, the range of the grid and the documented defaults', () => {
    const result = view();

    expect(result.grid.weeks).toHaveLength(6);
    expect(result.weeks).toHaveLength(6);
    expect(result.range).toEqual(result.grid.range);
    expect(result.range).toMatchObject({ start: '2026-11-30', end: '2027-01-10' });
    expect(result.invalid).toEqual([]);
  });

  it('builds five rows in auto mode for December 2026', () => {
    expect(view({ weeks: WeeksMode.Auto }).weeks).toHaveLength(5);
  });

  it('defaults to Sunday-first for en-US and Monday-first for ru', () => {
    expect(
      view({ firstDayOfWeek: undefined, locale: 'en-US' }).grid.weeks[0].days[0].dayOfWeek,
    ).toBe(0);
    expect(
      view({ firstDayOfWeek: undefined, locale: 'ru' }).grid.weeks[0].days[0].dayOfWeek,
    ).toBe(1);
  });

  it('lays out a multi-day all-day event as one span bar per week (AC 3)', () => {
    const result = view({
      events: [{ id: 'bar', title: 'Bar', start: '2026-12-03', end: '2026-12-09' }],
    });

    expect(result.weeks[0]).toMatchObject({ laneCount: 1 });
    expect(result.weeks[0].days[3].slots[0]).toMatchObject({
      startCol: 3,
      span: 4,
      isContinuedAfter: true,
      position: EventPosition.Start,
    });
    expect(result.weeks[1].days[0].slots[0]).toMatchObject({
      startCol: 0,
      span: 3,
      isContinuedBefore: true,
      position: EventPosition.End,
    });
  });

  it('repeats the event in every covered day in repeat mode (AC 4)', () => {
    const result = view({
      multiDayMode: MultiDayMode.Repeat,
      events: [{ id: 'bar', title: 'Bar', start: '2026-12-03', end: '2026-12-09' }],
    });
    const copies = result.weeks.flatMap((week) => week.days.flatMap((day) => day.events));

    expect(copies.map((placement) => placement.position)).toEqual([
      EventPosition.Start,
      EventPosition.Middle,
      EventPosition.Middle,
      EventPosition.Middle,
      EventPosition.Middle,
      EventPosition.Middle,
      EventPosition.End,
    ]);
  });

  it('shows an event that crosses midnight in the zone on both days (AC 8)', () => {
    const event: CalendarEvent = {
      id: 'late',
      title: 'Late',
      start: '2026-12-10T22:30:00Z',
      end: '2026-12-10T23:30:00Z',
    };

    const warsaw = view({ timeZone: 'Europe/Warsaw', events: [event] });
    expect(eventIdsOn(warsaw, '2026-12-10')).toEqual(['late']);
    expect(eventIdsOn(warsaw, '2026-12-11')).toEqual(['late']);
    expect(dayLayout(warsaw, '2026-12-10').events[0].isMultiDay).toBe(true);

    const utc = view({ timeZone: 'UTC', events: [event] });
    expect(eventIdsOn(utc, '2026-12-10')).toEqual(['late']);
    expect(eventIdsOn(utc, '2026-12-11')).toEqual([]);
  });

  it('keeps a timed event ending at local midnight off the next day (Example 3)', () => {
    const result = view({
      timeZone: 'Europe/Warsaw',
      events: [{ id: 'ends', title: 'Ends', start: '2026-12-10T10:00', end: '2026-12-11T00:00' }],
    });

    expect(eventIdsOn(result, '2026-12-10')).toEqual(['ends']);
    expect(eventIdsOn(result, '2026-12-11')).toEqual([]);
  });

  it('reports invalid events in the result and to onInvalid once each (AC 16)', () => {
    const reported: InvalidEvent[] = [];
    const events: CalendarEvent[] = [
      { id: 'backwards', title: 'Backwards', start: '2026-12-10', end: '2026-12-08' },
      { id: 'garbage', title: 'Garbage', start: 'whenever' },
      { id: 'fine', title: 'Fine', start: '2026-12-10' },
    ];

    const result = view({ events, onInvalid: (entry) => reported.push(entry) });

    expect(result.invalid.map((entry) => [entry.event.id, entry.reason])).toEqual([
      ['backwards', InvalidReason.EndBeforeStart],
      ['garbage', InvalidReason.UnparseableDate],
    ]);
    expect(reported).toEqual(result.invalid);
    expect(eventIdsOn(result, '2026-12-10')).toEqual(['fine']);
  });

  it('produces no placements for events outside the visible range', () => {
    const result = view({
      events: [
        { id: 'far-future', title: 'Far', start: '2027-03-01', end: '2027-03-05' },
        { id: 'far-past', title: 'Past', start: '2026-01-01' },
      ],
    });

    expect(result.weeks.flatMap((week) => week.days.flatMap((day) => day.events))).toEqual([]);
    expect(result.invalid).toEqual([]);
  });

  it('applies the default more overflow with maxVisible 3', () => {
    const events: CalendarEvent[] = ['a', 'b', 'c', 'd', 'e'].map((title, index) => ({
      id: index,
      title,
      start: '2026-12-10',
    }));

    const day = dayLayout(view({ events }), '2026-12-10');

    expect(day.visible).toHaveLength(3);
    expect(day.hiddenCount).toBe(2);
  });

  it('shows all events with scroll overflow and no hidden count', () => {
    const events: CalendarEvent[] = ['a', 'b', 'c', 'd', 'e'].map((title, index) => ({
      id: index,
      title,
      start: '2026-12-10',
    }));

    const day = dayLayout(view({ events, overflow: OverflowMode.Scroll }), '2026-12-10');

    expect(day.visible).toHaveLength(5);
    expect(day.hiddenCount).toBe(0);
  });
});
