import {
  CalendarEvent,
  MultiDayMode,
  OverflowMode,
  OverflowOptions,
  WeekLayout,
  WeeksMode,
} from './engine.models';
import { normalizeEvents } from './events.helpers';
import { buildMonthGrid } from './grid.helpers';
import { layoutWeek } from './layout.helpers';
import { applyOverflow } from './overflow.helpers';

const grid = buildMonthGrid({
  viewDate: new Date('2026-12-15T12:00:00Z'),
  timeZone: 'UTC',
  firstDayOfWeek: 1,
  weeks: WeeksMode.Fixed,
  weekend: [6, 0],
  now: new Date('2026-12-04T10:00:00Z'),
});
// Week of 2026-12-07; 2026-12-10 is column 3.
const week = grid.weeks[1];

function layOut(events: CalendarEvent[], options: OverflowOptions): WeekLayout {
  const normalized = normalizeEvents(events, { timeZone: 'UTC' });
  return applyOverflow(week, layoutWeek(week.days, normalized, MultiDayMode.Span), options);
}

function titles(list: { event: CalendarEvent }[]): string[] {
  return list.map((placement) => placement.event.title);
}

/** Five single-day all-day events on 2026-12-10, titled out of order. */
const crowded: CalendarEvent[] = [
  { id: 1, title: 'Echo', start: '2026-12-10' },
  { id: 2, title: 'Alpha', start: '2026-12-10' },
  { id: 3, title: 'Delta', start: '2026-12-10' },
  { id: 4, title: 'Bravo', start: '2026-12-10' },
  { id: 5, title: 'Charlie', start: '2026-12-10' },
];

describe('applyOverflow', () => {
  describe('more (AC 6)', () => {
    it('shows the first maxVisible events in order and counts the rest', () => {
      const layout = layOut(crowded, { overflow: OverflowMode.More, maxVisible: 3 });
      const day = layout.days[3];

      expect(layout.laneCount).toBe(5);
      expect(titles(day.events)).toEqual(['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo']);
      expect(titles(day.visible)).toEqual(['Alpha', 'Bravo', 'Charlie']);
      expect(titles(day.hidden)).toEqual(['Delta', 'Echo']);
      expect(day.hiddenCount).toBe(2);
    });

    it('puts visible placements in their lane slot and leaves hidden lanes empty', () => {
      const day = layOut(crowded, { overflow: OverflowMode.More, maxVisible: 3 }).days[3];

      expect(day.slots.map((slot) => slot?.event.title ?? null)).toEqual([
        'Alpha',
        'Bravo',
        'Charlie',
        null,
        null,
      ]);
    });

    it('hides everything when maxVisible is 0', () => {
      const day = layOut(crowded, { overflow: OverflowMode.More, maxVisible: 0 }).days[3];

      expect(day.visible).toEqual([]);
      expect(titles(day.hidden)).toEqual(['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo']);
      expect(day.hiddenCount).toBe(5);
    });

    it('floors maxVisible and treats negatives as 0', () => {
      const fractional = layOut(crowded, { overflow: OverflowMode.More, maxVisible: 2.9 });
      expect(fractional.days[3].hiddenCount).toBe(3);
      const negative = layOut(crowded, { overflow: OverflowMode.More, maxVisible: -4 });
      expect(negative.days[3].hiddenCount).toBe(5);
    });

    it('hides a span bar on every day it covers when its lane is past the cutoff', () => {
      const bars: CalendarEvent[] = ['A', 'B', 'C', 'D'].map((title, index) => ({
        id: index,
        title,
        start: '2026-12-07',
        end: '2026-12-13',
      }));
      const layout = layOut(bars, { overflow: OverflowMode.More, maxVisible: 3 });

      expect(layout.laneCount).toBe(4);
      for (const day of layout.days) {
        expect(titles(day.visible)).toEqual(['A', 'B', 'C']);
        expect(titles(day.hidden)).toEqual(['D']);
        expect(day.hiddenCount).toBe(1);
        expect(day.slots.map((slot) => slot?.event.title ?? null)).toEqual(
          day.day.column === 0 ? ['A', 'B', 'C', null] : [null, null, null, null],
        );
      }
    });
  });

  describe('scroll and expand (AC 7)', () => {
    it.each([OverflowMode.Scroll, OverflowMode.Expand] as const)(
      'shows every event with no hidden count for %s',
      (overflow) => {
        const day = layOut(crowded, { overflow, maxVisible: 3 }).days[3];

        expect(titles(day.visible)).toEqual(['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo']);
        expect(day.hidden).toEqual([]);
        expect(day.hiddenCount).toBe(0);
        expect(day.slots.every((slot) => slot !== null)).toBe(true);
      },
    );
  });

  it('lists no events on days without placements', () => {
    const layout = layOut(crowded, { overflow: OverflowMode.More, maxVisible: 3 });

    expect(layout.days[0]).toMatchObject({
      events: [],
      visible: [],
      hidden: [],
      hiddenCount: 0,
      slots: [null, null, null, null, null],
    });
  });
});
