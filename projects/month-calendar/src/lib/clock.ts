import { InjectionToken } from '@angular/core';

/** Supplies "now" for `today` and `isToday`. Tests replace it with a fixed instant. */
export const CALENDAR_CLOCK = new InjectionToken<() => Date>('CALENDAR_CLOCK', {
  factory: () => () => new Date(),
});
