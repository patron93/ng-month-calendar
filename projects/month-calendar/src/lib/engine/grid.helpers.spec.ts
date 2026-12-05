import { BuildMonthGridOptions, WeeksMode } from './engine.models';
import { buildMonthGrid } from './grid.helpers';

const WARSAW_VIEW = new Date('2026-12-15T12:00:00Z');
const NOW = new Date('2026-12-04T10:00:00Z');

function gridOptions(overrides: Partial<BuildMonthGridOptions> = {}): BuildMonthGridOptions {
  return {
    viewDate: WARSAW_VIEW,
    timeZone: 'Europe/Warsaw',
    firstDayOfWeek: 1,
    weeks: WeeksMode.Fixed,
    weekend: [6, 0],
    now: NOW,
    ...overrides,
  };
}

function allDays(grid: ReturnType<typeof buildMonthGrid>) {
  return grid.weeks.flatMap((week) => week.days);
}

describe('buildMonthGrid', () => {
  it('builds 6 fixed rows of 7 days starting on the Monday before the 1st', () => {
    const grid = buildMonthGrid(gridOptions());

    expect(grid.year).toBe(2026);
    expect(grid.month).toBe(12);
    expect(grid.weeks).toHaveLength(6);
    grid.weeks.forEach((week, index) => {
      expect(week.index).toBe(index);
      expect(week.days).toHaveLength(7);
    });
    expect(grid.weeks[0].days[0].date).toBe('2026-11-30');
    expect(grid.weeks[5].days[6].date).toBe('2027-01-10');
    expect(grid.range.start).toBe('2026-11-30');
    expect(grid.range.end).toBe('2027-01-10');
  });

  it('builds only the rows the month needs in auto mode', () => {
    const grid = buildMonthGrid(gridOptions({ weeks: WeeksMode.Auto }));

    expect(grid.weeks).toHaveLength(5);
    expect(grid.weeks[4].days[6].date).toBe('2027-01-03');
    expect(grid.range.end).toBe('2027-01-03');
  });

  it('starts the week on Sunday when firstDayOfWeek is 0', () => {
    const grid = buildMonthGrid(gridOptions({ firstDayOfWeek: 0, weeks: WeeksMode.Auto }));

    expect(grid.weeks[0].days[0].date).toBe('2026-11-29');
    expect(grid.weeks[0].days[0].dayOfWeek).toBe(0);
    // Sun 2026-11-29 … Sat 2027-01-02: 2 leading days + 31 days = 5 rows.
    expect(grid.weeks).toHaveLength(5);
  });

  it('takes the month from viewDate in the given time zone', () => {
    // 2027-01-01 00:30 in Warsaw is still 2026-12-31 in UTC.
    const viewDate = new Date('2027-01-01T00:30:00+01:00');
    const warsaw = buildMonthGrid(gridOptions({ viewDate, timeZone: 'Europe/Warsaw' }));
    const utc = buildMonthGrid(gridOptions({ viewDate, timeZone: 'UTC' }));

    expect(warsaw.month).toBe(1);
    expect(warsaw.year).toBe(2027);
    expect(utc.month).toBe(12);
  });

  it('keeps every row as 7 consecutive distinct dates across a DST change', () => {
    const grid = buildMonthGrid(
      gridOptions({
        viewDate: new Date('2026-03-15T12:00:00Z'),
        timeZone: 'America/New_York',
        firstDayOfWeek: 0,
      }),
    );

    for (const week of grid.weeks) {
      const dates = week.days.map((day) => day.date);
      expect(new Set(dates).size).toBe(7);
      for (let i = 1; i < dates.length; i++) {
        const previous = new Date(`${dates[i - 1]}T00:00:00Z`).getTime();
        const current = new Date(`${dates[i]}T00:00:00Z`).getTime();
        expect(current - previous).toBe(86_400_000);
      }
    }
  });

  it('sets column, day-of-week and the weekend flag for each day', () => {
    const grid = buildMonthGrid(gridOptions());
    const row = grid.weeks[0].days;

    expect(row.map((day) => day.column)).toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect(row.map((day) => day.dayOfWeek)).toEqual([1, 2, 3, 4, 5, 6, 0]);
    // Mon 2026-11-30 … Sun 2026-12-06: Saturday 12-05 and Sunday 12-06 are weekend days.
    const weekend = Object.fromEntries(row.map((day) => [day.date, day.isWeekend]));
    expect(weekend['2026-11-30']).toBe(false);
    expect(weekend['2026-12-05']).toBe(true);
    expect(weekend['2026-12-06']).toBe(true);
  });

  it('marks exactly the current day as today, using now in the grid time zone', () => {
    const grid = buildMonthGrid(gridOptions());
    const todays = allDays(grid).filter((day) => day.isToday);
    expect(todays.map((day) => day.date)).toEqual(['2026-12-04']);

    // 23:30 UTC on Dec 4 is already Dec 5 in Warsaw.
    const lateNow = new Date('2026-12-04T23:30:00Z');
    const warsaw = buildMonthGrid(gridOptions({ now: lateNow }));
    const utc = buildMonthGrid(gridOptions({ now: lateNow, timeZone: 'UTC' }));
    expect(allDays(warsaw).filter((day) => day.isToday).map((day) => day.date)).toEqual([
      '2026-12-05',
    ]);
    expect(allDays(utc).filter((day) => day.isToday).map((day) => day.date)).toEqual([
      '2026-12-04',
    ]);
  });

  it('flags adjacent-month days as outside', () => {
    const grid = buildMonthGrid(gridOptions());
    const days = allDays(grid);
    const byDate = new Map(days.map((day) => [day.date, day]));

    expect(byDate.get('2026-11-30')?.isOutside).toBe(true);
    expect(byDate.get('2026-12-01')?.isOutside).toBe(false);
    expect(byDate.get('2026-12-31')?.isOutside).toBe(false);
    expect(byDate.get('2027-01-01')?.isOutside).toBe(true);
    expect(days.filter((day) => !day.isOutside)).toHaveLength(31);
  });
});
