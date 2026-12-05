import {
  resolveTimeZone,
  startOfDayInstant,
  wallTimeToInstant,
  zonedDateTime,
} from './time-zone.helpers';

describe('time-zone', () => {
  it('defaults to the browser time zone', () => {
    expect(resolveTimeZone()).toBe(Intl.DateTimeFormat().resolvedOptions().timeZone);
    expect(resolveTimeZone('Europe/Warsaw')).toBe('Europe/Warsaw');
  });

  it('converts an instant to its wall date and minutes in a zone', () => {
    expect(zonedDateTime(new Date('2026-12-10T22:30:00Z'), 'Europe/Warsaw')).toEqual({
      date: '2026-12-10',
      minutes: 1410,
    });
    expect(zonedDateTime(new Date('2026-12-10T22:30:00Z'), 'UTC')).toEqual({
      date: '2026-12-10',
      minutes: 1350,
    });
    expect(zonedDateTime(new Date('2026-12-10T23:30:00Z'), 'Europe/Warsaw')).toEqual({
      date: '2026-12-11',
      minutes: 30,
    });
  });

  it('finds the start of a day in a zone that is ahead of UTC', () => {
    expect(startOfDayInstant('2026-12-28', 'Europe/Warsaw').toISOString()).toBe(
      '2026-12-27T23:00:00.000Z',
    );
    expect(startOfDayInstant('2027-02-08', 'Europe/Warsaw').toISOString()).toBe(
      '2027-02-07T23:00:00.000Z',
    );
  });

  it('uses the offset in effect on the day across a DST change', () => {
    expect(startOfDayInstant('2026-03-29', 'Europe/Warsaw').toISOString()).toBe(
      '2026-03-28T23:00:00.000Z',
    );
    expect(startOfDayInstant('2026-03-30', 'Europe/Warsaw').toISOString()).toBe(
      '2026-03-29T22:00:00.000Z',
    );
  });

  it('moves a non-existent midnight forward to the first existing instant', () => {
    expect(startOfDayInstant('2026-09-06', 'America/Santiago').toISOString()).toBe(
      '2026-09-06T04:00:00.000Z',
    );
  });

  it('moves a non-existent wall time inside a gap forward to the transition', () => {
    // Warsaw jumps 02:00 CET → 03:00 CEST on 2026-03-29 at 01:00Z.
    expect(wallTimeToInstant('2026-03-29', 150, 'Europe/Warsaw').toISOString()).toBe(
      '2026-03-29T01:00:00.000Z',
    );
  });

  it('takes the earlier instant for an ambiguous wall time', () => {
    // Warsaw repeats 02:00–03:00 on 2026-10-25; 02:30 CEST is 00:30Z, 02:30 CET is 01:30Z.
    expect(wallTimeToInstant('2026-10-25', 150, 'Europe/Warsaw').toISOString()).toBe(
      '2026-10-25T00:30:00.000Z',
    );
  });

  it('maps wall times to instants and back', () => {
    const instant = wallTimeToInstant('2026-12-10', 1410, 'Europe/Warsaw');
    expect(instant.toISOString()).toBe('2026-12-10T22:30:00.000Z');
    expect(zonedDateTime(instant, 'Europe/Warsaw')).toEqual({ date: '2026-12-10', minutes: 1410 });
  });
});
