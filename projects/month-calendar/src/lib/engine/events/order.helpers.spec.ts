import { normalizeEvents } from './events.helpers';
import { CalendarEvent, NormalizedEvent } from './events.models';
import { compareEvents } from './order.helpers';

function normalize(events: CalendarEvent[]): NormalizedEvent[] {
  return normalizeEvents(events, { timeZone: 'UTC' });
}

function sortedIds(events: CalendarEvent[]): (string | number)[] {
  return normalize(events)
    .sort(compareEvents)
    .map((entry) => entry.event.id);
}

describe('compareEvents', () => {
  const fixture: CalendarEvent[] = [
    { id: 'd', title: 'Coffee', start: '2026-12-05T08:00' },
    { id: 'b', title: 'Holiday', start: '2026-12-03' },
    { id: 2, title: 'Review', start: '2026-12-05T10:00', end: '2026-12-05T11:00', isAllDay: false },
    { id: 'a', title: 'Conference', start: '2026-12-05', end: '2026-12-06' },
    { id: 'c', title: 'Standup', start: '2026-12-05T09:00' },
    { id: 'g', title: 'Night shift', start: '2026-12-04T23:00', end: '2026-12-05T01:00' },
    { id: 1, title: 'Review', start: '2026-12-05T10:00', end: '2026-12-05T11:00', isAllDay: false },
  ];

  it('orders all-day and multi-day events first, then timed events by start, title, id', () => {
    expect(sortedIds(fixture)).toEqual(['g', 'a', 'b', 'd', 'c', 1, 2]);
  });

  it('does not depend on input order', () => {
    expect(sortedIds([...fixture].reverse())).toEqual(['g', 'a', 'b', 'd', 'c', 1, 2]);
  });

  it('sorts numeric ids numerically and other ids as strings', () => {
    const numeric: CalendarEvent[] = [
      { id: 10, title: 'Same', start: '2026-12-05T10:00' },
      { id: 9, title: 'Same', start: '2026-12-05T10:00' },
    ];
    const strings: CalendarEvent[] = [
      { id: '10', title: 'Same', start: '2026-12-05T10:00' },
      { id: '9', title: 'Same', start: '2026-12-05T10:00' },
    ];

    expect(sortedIds(numeric)).toEqual([9, 10]);
    expect(sortedIds(strings)).toEqual(['10', '9']);
  });

  it('falls back to input index when everything else ties', () => {
    const twins: CalendarEvent[] = [
      { id: 'x', title: 'Same', start: '2026-12-05T10:00' },
      { id: 'x', title: 'Same', start: '2026-12-05T10:00' },
    ];
    const [first, second] = normalize(twins).sort(compareEvents);

    expect(first.index).toBe(0);
    expect(second.index).toBe(1);
  });

  it('compares code units for titles', () => {
    const titles: CalendarEvent[] = [
      { id: 1, title: 'b', start: '2026-12-05T10:00' },
      { id: 2, title: 'B', start: '2026-12-05T10:00' },
      { id: 3, title: 'a', start: '2026-12-05T10:00' },
    ];

    expect(sortedIds(titles)).toEqual([2, 3, 1]);
  });
});
