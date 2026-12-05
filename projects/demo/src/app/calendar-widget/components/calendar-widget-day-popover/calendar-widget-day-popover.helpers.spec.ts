import { dayCellSelector, popoverPositionOf } from './calendar-widget-day-popover.helpers';

const createRect = (left: number, top: number, width = 40, height = 40): DOMRect => ({
  left,
  top,
  width,
  height,
  right: left + width,
  bottom: top + height,
  x: left,
  y: top,
  toJSON: () => ({}),
});

describe('calendar widget day popover helpers', () => {
  const viewportWidth = 1000;
  const viewportHeight = 800;

  it('builds the day cell selector', () => {
    expect(dayCellSelector('2026-12-25')).toBe('[data-date="2026-12-25"]');
  });

  it('centers the popover under the cell', () => {
    expect(popoverPositionOf(createRect(400, 100), 100, viewportWidth, viewportHeight))
      .toEqual({ left: 290, top: 146 });
  });

  it('keeps the popover inside the viewport horizontally', () => {
    expect(popoverPositionOf(createRect(0, 100), 100, viewportWidth, viewportHeight).left).toBe(8);
    expect(popoverPositionOf(createRect(990, 100), 100, viewportWidth, viewportHeight).left)
      .toBe(viewportWidth - 260 - 8);
  });

  it('flips above the cell when there is no room below', () => {
    expect(popoverPositionOf(createRect(400, 700), 200, viewportWidth, viewportHeight).top)
      .toBe(700 - 6 - 200);
  });
});
