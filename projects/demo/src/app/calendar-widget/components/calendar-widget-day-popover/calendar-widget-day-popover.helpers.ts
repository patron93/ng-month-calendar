import {
  POPOVER_GAP,
  POPOVER_WIDTH,
  VIEWPORT_MARGIN,
} from './calendar-widget-day-popover.constants';
import { PopoverPosition } from './calendar-widget-day-popover.models';

/** CSS selector of the day cell the library renders for a `YYYY-MM-DD` key. */
export function dayCellSelector(date: string): string {
  return `[data-date="${date}"]`;
}

/** Centers the popover under the cell, flips above it when it would overflow the viewport. */
export function popoverPositionOf(
  cell: DOMRect,
  popoverHeight: number,
  viewportWidth: number,
  viewportHeight: number,
): PopoverPosition {
  const center = cell.left + cell.width / 2 - POPOVER_WIDTH / 2;
  const left = Math.max(
    VIEWPORT_MARGIN,
    Math.min(center, viewportWidth - POPOVER_WIDTH - VIEWPORT_MARGIN),
  );
  const bottomEdge = cell.bottom + POPOVER_GAP + popoverHeight;
  const isOverflowing = bottomEdge > viewportHeight - VIEWPORT_MARGIN;
  const canFlip = cell.top - POPOVER_GAP - popoverHeight >= VIEWPORT_MARGIN;
  const top = isOverflowing && canFlip
    ? cell.top - POPOVER_GAP - popoverHeight
    : cell.bottom + POPOVER_GAP;

  return { left, top: Math.max(VIEWPORT_MARGIN, top) };
}
