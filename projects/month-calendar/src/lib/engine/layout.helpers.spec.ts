import {
  CalendarDay,
  CalendarEvent,
  CalendarWeek,
  EventPlacement,
  EventPosition,
  MultiDayMode,
  NormalizedEvent,
  WeeksMode,
} from './engine.models';
import { addDays } from './dates.helpers';
import { normalizeEvents } from './events.helpers';
import { buildMonthGrid } from './grid.helpers';
import { layoutWeek } from './layout.helpers';

const NOW = new Date('2026-12-04T10:00:00Z');

function december(): ReturnType<typeof buildMonthGrid> {
  return buildMonthGrid({
    viewDate: new Date('2026-12-15T12:00:00Z'),
    timeZone: 'UTC',
    firstDayOfWeek: 1,
    weeks: WeeksMode.Fixed,
    weekend: [6, 0],
    now: NOW,
  });
}

function normalize(events: CalendarEvent[]): NormalizedEvent[] {
  return normalizeEvents(events, { timeZone: 'UTC' });
}

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Deterministic mix of all-day and timed events around December 2026. */
function generatedEvents(seed: number): CalendarEvent[] {
  const random = mulberry32(seed);
  const pick = (max: number) => Math.floor(random() * max);
  return Array.from({ length: 30 }, (_, index) => {
    const start = addDays('2026-11-30', pick(32));
    if (random() < 0.6) {
      return { id: index, title: `All-day ${index}`, start, end: addDays(start, pick(9)) };
    }
    const startInstant = Date.parse(`${start}T${String(pick(24)).padStart(2, '0')}:00:00Z`);
    const durationHours = 1 + pick(60);
    return {
      id: index,
      title: `Timed ${index}`,
      start: new Date(startInstant).toISOString(),
      end: new Date(startInstant + durationHours * 3_600_000).toISOString(),
    };
  });
}

function placementsOf(
  week: CalendarWeek,
  events: NormalizedEvent[],
  mode: MultiDayMode,
): EventPlacement[] {
  return layoutWeek(week.days, events, mode);
}

function ids(placements: EventPlacement[]): unknown[] {
  return placements.map((placement) => placement.event.id);
}

describe('layoutWeek', () => {
  const grid = december();
  const bar: CalendarEvent = { id: 'bar', title: 'Bar', start: '2026-12-03', end: '2026-12-09' };

  describe('span mode (AC 3)', () => {
    it('clips the event to two segments, one per week', () => {
      const events = normalize([bar]);
      const first = placementsOf(grid.weeks[0], events, MultiDayMode.Span);
      const second = placementsOf(grid.weeks[1], events, MultiDayMode.Span);

      expect(first).toHaveLength(1);
      expect(first[0]).toMatchObject({
        startCol: 3,
        span: 4,
        lane: 0,
        isContinuedBefore: false,
        isContinuedAfter: true,
        position: EventPosition.Start,
        isAllDay: true,
        isMultiDay: true,
      });
      expect(second).toHaveLength(1);
      expect(second[0]).toMatchObject({
        startCol: 0,
        span: 3,
        lane: 0,
        isContinuedBefore: true,
        isContinuedAfter: false,
        position: EventPosition.End,
      });
      expect(first[0].startDate).toBe('2026-12-03');
      expect(first[0].endDate).toBe('2026-12-09');
    });

    it('marks a segment that continues on both sides as middle', () => {
      const long = normalize([
        { id: 'long', title: 'Long', start: '2026-11-25', end: '2026-12-20' },
      ]);
      const [segment] = placementsOf(grid.weeks[1], long, MultiDayMode.Span);

      expect(segment).toMatchObject({
        startCol: 0,
        span: 7,
        isContinuedBefore: true,
        isContinuedAfter: true,
        position: EventPosition.Middle,
      });
    });

    it('gives a multi-day event that fits inside one week a single segment marked single', () => {
      const [segment] = placementsOf(
        grid.weeks[1],
        normalize([{ id: 'in', title: 'In', start: '2026-12-08', end: '2026-12-09' }]),
        MultiDayMode.Span,
      );

      expect(segment).toMatchObject({
        startCol: 1,
        span: 2,
        isContinuedBefore: false,
        isContinuedAfter: false,
        position: EventPosition.Single,
      });
    });

    it('gives a single-day timed event a single one-column segment', () => {
      const [segment] = placementsOf(
        grid.weeks[1],
        normalize([
          { id: 'dot', title: 'Dot', start: '2026-12-09T09:30:00Z', end: '2026-12-09T10:00:00Z' },
        ]),
        MultiDayMode.Span,
      );

      expect(segment).toMatchObject({
        startCol: 2,
        span: 1,
        lane: 0,
        position: EventPosition.Single,
        isMultiDay: false,
        startMinutes: 570,
      });
    });

    it('puts overlapping multi-day events in different lanes (AC 5)', () => {
      const events = normalize([
        { id: 'a', title: 'A', start: '2026-12-02', end: '2026-12-05' },
        { id: 'b', title: 'B', start: '2026-12-04', end: '2026-12-08' },
      ]);
      const placements = placementsOf(grid.weeks[0], events, MultiDayMode.Span);

      // b lasts 5 days, a lasts 4, so b is laid out first.
      expect(placements.map((placement) => [placement.event.id, placement.lane])).toEqual([
        ['b', 0],
        ['a', 1],
      ]);
    });

    it('reuses the lowest free lane for bars that do not overlap', () => {
      const events = normalize([
        { id: 'long', title: 'Long', start: '2026-12-01', end: '2026-12-04' },
        { id: 'short', title: 'Short', start: '2026-12-02', end: '2026-12-03' },
        { id: 'later', title: 'Later', start: '2026-12-05', end: '2026-12-06' },
      ]);
      const placements = placementsOf(grid.weeks[0], events, MultiDayMode.Span);

      expect(placements.map((placement) => [placement.event.id, placement.lane])).toEqual([
        ['long', 0],
        ['short', 1],
        ['later', 0],
      ]);
    });

    it('returns placements in compareEvents order', () => {
      const events = normalize([
        { id: 'timed', title: 'Timed', start: '2026-12-02T09:00:00Z', end: '2026-12-02T10:00:00Z' },
        { id: 'short', title: 'Short', start: '2026-12-02', end: '2026-12-03' },
        { id: 'long', title: 'Long', start: '2026-12-01', end: '2026-12-04' },
      ]);

      expect(ids(placementsOf(grid.weeks[0], events, MultiDayMode.Span))).toEqual([
        'long',
        'short',
        'timed',
      ]);
    });

    it('lays out no lane with two overlapping placements across generated fixtures (AC 5)', () => {
      for (const seed of [1, 2, 3]) {
        const events = normalize(generatedEvents(seed));
        let deepestLane = 0;

        for (const week of grid.weeks) {
          const placements = placementsOf(week, events, MultiDayMode.Span);
          const expected = events.filter(
            (event) => event.endDate >= week.days[0].date && event.startDate <= week.days[6].date,
          );
          expect(placements, `seed ${seed}, week ${week.index}`).toHaveLength(expected.length);

          for (let i = 0; i < placements.length; i++) {
            deepestLane = Math.max(deepestLane, placements[i].lane);
            for (let j = i + 1; j < placements.length; j++) {
              const a = placements[i];
              const b = placements[j];
              if (a.lane !== b.lane) {
                continue;
              }
              const overlaps = a.startCol < b.startCol + b.span && b.startCol < a.startCol + a.span;
              expect(overlaps, `seed ${seed}, week ${week.index}, lane ${a.lane}`).toBe(false);
            }
          }
        }
        expect(deepestLane, `seed ${seed} produces stacked bars`).toBeGreaterThan(0);
      }
    });
  });

  describe('repeat mode (AC 4)', () => {
    it('places one copy in every covered day with start, middle and end positions', () => {
      const events = normalize([bar]);
      const placements = grid.weeks.flatMap((week) =>
        placementsOf(week, events, MultiDayMode.Repeat),
      );

      expect(placements).toHaveLength(7);
      expect(placements.map((placement) => placement.position)).toEqual([
        EventPosition.Start,
        EventPosition.Middle,
        EventPosition.Middle,
        EventPosition.Middle,
        EventPosition.Middle,
        EventPosition.Middle,
        EventPosition.End,
      ]);
      expect(placements.every((placement) => placement.span === 1)).toBe(true);
    });

    it('marks a one-day event as single and numbers lanes by day', () => {
      const events = normalize([
        { id: 'a', title: 'A', start: '2026-12-10' },
        { id: 'b', title: 'B', start: '2026-12-10', end: '2026-12-11' },
      ]);
      const placements = placementsOf(grid.weeks[1], events, MultiDayMode.Repeat);
      const onThursday = placements.filter((placement) => placement.startCol === 3);

      // b lasts 2 days, so it sorts before the one-day event a.
      expect(
        onThursday.map((placement) => [placement.event.id, placement.lane, placement.position]),
      ).toEqual([
        ['b', 0, EventPosition.Start],
        ['a', 1, EventPosition.Single],
      ]);
      expect(
        placements.find((placement) => placement.event.id === 'b' && placement.startCol === 4),
      ).toMatchObject({
        lane: 0,
        position: EventPosition.End,
        isContinuedBefore: true,
        isContinuedAfter: false,
      });
    });
  });

  it('lays out nothing for an event outside the week', () => {
    const events = normalize([{ id: 'far', title: 'Far', start: '2027-03-01', end: '2027-03-02' }]);

    expect(grid.weeks.flatMap((week) => placementsOf(week, events, MultiDayMode.Span))).toEqual([]);
    expect(
      grid.weeks.flatMap((week) => placementsOf(week, events, MultiDayMode.Repeat)),
    ).toEqual([]);
  });

  it('accepts any CalendarDay array of seven days', () => {
    const days: CalendarDay[] = grid.weeks[0].days;
    expect(layoutWeek(days, normalize([bar]), MultiDayMode.Span)).toHaveLength(1);
  });

  it('places a timed ISO instant on its zone day, not its literal date (Los Angeles)', () => {
    const events = normalizeEvents(
      [{ id: 'la', title: 'LA', start: '2026-12-10T05:00:00Z', end: '2026-12-10T06:00:00Z' }],
      { timeZone: 'America/Los_Angeles' },
    );

    expect(placementsOf(grid.weeks[1], events, MultiDayMode.Span)).toMatchObject([
      {
        startCol: 2,
        span: 1,
        lane: 0,
        position: EventPosition.Single,
        isMultiDay: false,
        startMinutes: 21 * 60,
      },
    ]);
  });

  it('never produces a placement with span or durationDays below 1 for mixed zones', () => {
    const zones = ['UTC', 'Europe/Warsaw', 'America/Los_Angeles', 'Pacific/Kiritimati'];
    for (const timeZone of zones) {
      for (const seed of [1, 7, 42]) {
        const events = normalizeEvents(generatedEvents(seed), { timeZone });
        for (const event of events) {
          const label = `${timeZone} seed ${seed} id ${String(event.event.id)}`;
          expect(event.durationDays, label).toBeGreaterThanOrEqual(1);
        }
        for (const week of grid.weeks) {
          const placements = [
            ...layoutWeek(week.days, events, MultiDayMode.Span),
            ...layoutWeek(week.days, events, MultiDayMode.Repeat),
          ];
          for (const placement of placements) {
            const label = `${timeZone} seed ${seed} id ${String(placement.event.id)}`;
            expect(placement.span, label).toBeGreaterThanOrEqual(1);
          }
        }
      }
    }
  });
});
