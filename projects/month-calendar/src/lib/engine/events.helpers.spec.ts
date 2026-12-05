import { CalendarEvent, InvalidEvent, InvalidReason } from './engine.models';
import { normalizeEvents } from './events.helpers';
import { startOfDayInstant } from './time-zone.helpers';

function event(overrides: Partial<CalendarEvent> & Pick<CalendarEvent, 'start'>): CalendarEvent {
  return { id: 1, title: 'Event', ...overrides };
}

function normalizeOne(input: CalendarEvent, timeZone = 'UTC') {
  const [result] = normalizeEvents([input], { timeZone });
  return result;
}

describe('normalizeEvents', () => {
  it('treats a date-only start as all-day with an inclusive end', () => {
    const result = normalizeOne(event({ start: '2026-12-03', end: '2026-12-07' }));

    expect(result).toMatchObject({
      index: 0,
      isAllDay: true,
      startDate: '2026-12-03',
      endDate: '2026-12-07',
      durationDays: 5,
      isMultiDay: true,
      startMinutes: 0,
    });
    expect(result.startMs).toBe(startOfDayInstant('2026-12-03', 'UTC').getTime());
    expect(result.endMs).toBe(startOfDayInstant('2026-12-08', 'UTC').getTime());
  });

  it('makes a single-day all-day event when end is omitted', () => {
    const result = normalizeOne(event({ start: '2026-12-10' }));

    expect(result).toMatchObject({
      isAllDay: true,
      startDate: '2026-12-10',
      endDate: '2026-12-10',
      durationDays: 1,
      isMultiDay: false,
    });
  });

  it('takes the zone date of an all-day Date object', () => {
    const instant = new Date('2026-12-10T23:30:00Z');

    expect(
      normalizeOne(event({ start: instant, isAllDay: true }), 'Europe/Warsaw').startDate,
    ).toBe('2026-12-11');
    expect(normalizeOne(event({ start: instant, isAllDay: true }), 'UTC').startDate).toBe(
      '2026-12-10',
    );
  });

  it('takes the first 10 characters of an all-day ISO datetime string', () => {
    const result = normalizeOne(
      event({ start: '2026-12-10T23:30:00Z', isAllDay: true }),
      'Europe/Warsaw',
    );

    expect(result).toMatchObject({
      isAllDay: true,
      startDate: '2026-12-10',
      endDate: '2026-12-10',
    });
  });

  it('reads a timed string without offset as wall time in the zone', () => {
    const result = normalizeOne(
      event({ start: '2026-12-10T09:30', end: '2026-12-10T10:15' }),
      'Europe/Warsaw',
    );

    expect(result.isAllDay).toBe(false);
    expect(result.startMinutes).toBe(9 * 60 + 30);
    expect(result.startMs).toBe(Date.UTC(2026, 11, 10, 8, 30));
    expect(result.endMs).toBe(Date.UTC(2026, 11, 10, 9, 15));
    expect(result.isMultiDay).toBe(false);
  });

  it('uses the same date for a timed event with no end', () => {
    const result = normalizeOne(
      event({ start: new Date('2026-12-10T22:30:00Z') }),
      'Europe/Warsaw',
    );

    expect(result).toMatchObject({
      isAllDay: false,
      startDate: '2026-12-10',
      endDate: '2026-12-10',
      startMinutes: 23 * 60 + 30,
      endMs: result.startMs,
      durationDays: 1,
      isMultiDay: false,
    });
  });

  it('covers two days for a timed event that crosses midnight in the zone (AC 8)', () => {
    const input = event({ start: '2026-12-10T22:30:00Z', end: '2026-12-10T23:30:00Z' });

    const warsaw = normalizeOne(input, 'Europe/Warsaw');
    expect(warsaw).toMatchObject({
      startDate: '2026-12-10',
      endDate: '2026-12-11',
      durationDays: 2,
      isMultiDay: true,
    });

    const utc = normalizeOne(input, 'UTC');
    expect(utc).toMatchObject({
      startDate: '2026-12-10',
      endDate: '2026-12-10',
      isMultiDay: false,
    });
  });

  it('takes the zone date of a timed ISO instant, not its literal date', () => {
    const result = normalizeOne(
      event({ start: '2026-12-10T23:30:00Z', end: '2026-12-11T00:30:00Z' }),
      'Europe/Warsaw',
    );

    expect(result).toMatchObject({
      isAllDay: false,
      startDate: '2026-12-11',
      endDate: '2026-12-11',
      startMinutes: 30,
      isMultiDay: false,
    });
  });

  it('takes the zone date of a timed ISO instant that falls on the previous zone day', () => {
    const result = normalizeOne(
      event({ start: '2026-12-10T05:00:00Z', end: '2026-12-10T06:00:00Z' }),
      'America/Los_Angeles',
    );

    expect(result).toMatchObject({
      isAllDay: false,
      startDate: '2026-12-09',
      endDate: '2026-12-09',
      startMinutes: 21 * 60,
      durationDays: 1,
      isMultiDay: false,
    });
  });

  it('takes the zone date of a timed ISO string with an offset', () => {
    const result = normalizeOne(
      event({ start: '2026-12-10T00:30:00+05:00', end: '2026-12-10T01:30:00+05:00' }),
      'Europe/Warsaw',
    );

    expect(result).toMatchObject({
      isAllDay: false,
      startDate: '2026-12-09',
      endDate: '2026-12-09',
      startMinutes: 20 * 60 + 30,
      isMultiDay: false,
    });
  });

  it('takes the literal date of an all-day ISO datetime with a Z suffix in any zone', () => {
    for (const timeZone of ['UTC', 'Europe/Warsaw', 'America/Los_Angeles']) {
      const result = normalizeOne(
        event({ start: '2026-12-10T23:00:00Z', end: '2026-12-10T23:00:00Z', isAllDay: true }),
        timeZone,
      );
      expect(result, timeZone).toMatchObject({
        isAllDay: true,
        startDate: '2026-12-10',
        endDate: '2026-12-10',
      });
    }
  });

  it('ends a timed event that finishes at local midnight on the previous day (Example 3)', () => {
    const result = normalizeOne(
      event({ start: '2026-12-10T10:00', end: '2026-12-11T00:00' }),
      'Europe/Warsaw',
    );

    expect(result).toMatchObject({
      startDate: '2026-12-10',
      endDate: '2026-12-10',
      isMultiDay: false,
    });
  });

  it('keeps an all-day date on the same day in every zone (AC 9)', () => {
    for (const timeZone of ['UTC', 'Europe/Warsaw', 'America/Los_Angeles', 'Pacific/Kiritimati']) {
      const result = normalizeOne(event({ start: '2026-12-10' }), timeZone);
      expect(result.startDate, timeZone).toBe('2026-12-10');
      expect(result.endDate, timeZone).toBe('2026-12-10');
    }
  });

  it('gives a zero-length timed event its start date', () => {
    const result = normalizeOne(
      event({ start: '2026-12-10T10:00', end: '2026-12-10T10:00' }),
      'UTC',
    );

    expect(result).toMatchObject({
      startDate: '2026-12-10',
      endDate: '2026-12-10',
      isMultiDay: false,
    });
  });

  it('skips end-before-start events, reports them once, and keeps input indexes', () => {
    const invalid: InvalidEvent[] = [];
    const events: CalendarEvent[] = [
      event({ id: 'a', start: '2026-12-10', end: '2026-12-08' }),
      event({ id: 'b', start: '2026-12-10' }),
      event({ id: 'c', start: '2026-12-10T12:00', end: '2026-12-10T11:00' }),
    ];

    const result = normalizeEvents(events, {
      timeZone: 'UTC',
      onInvalid: (entry) => invalid.push(entry),
    });

    expect(result.map((entry) => entry.event.id)).toEqual(['b']);
    expect(result[0].index).toBe(1);
    expect(invalid).toEqual([
      { event: events[0], reason: InvalidReason.EndBeforeStart },
      { event: events[2], reason: InvalidReason.EndBeforeStart },
    ]);
  });

  it('skips unparseable dates with reason unparseable-date (AC 16)', () => {
    const invalid: InvalidEvent[] = [];
    const events: CalendarEvent[] = [
      event({ id: 'a', start: 'not a date' }),
      event({ id: 'b', start: '2026-02-30' }),
      event({ id: 'c', start: '2026-12-10', end: 'soon' }),
      event({ id: 'd', start: new Date('invalid') }),
    ];

    const result = normalizeEvents(events, {
      timeZone: 'UTC',
      onInvalid: (entry) => invalid.push(entry),
    });

    expect(result).toEqual([]);
    expect(invalid.map((entry) => [entry.event.id, entry.reason])).toEqual([
      ['a', InvalidReason.UnparseableDate],
      ['b', InvalidReason.UnparseableDate],
      ['c', InvalidReason.UnparseableDate],
      ['d', InvalidReason.UnparseableDate],
    ]);
  });

  it('does not require an onInvalid callback', () => {
    expect(normalizeEvents([event({ start: 'nope' })], { timeZone: 'UTC' })).toEqual([]);
  });
});
