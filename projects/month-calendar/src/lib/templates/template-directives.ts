import { Directive, inject, input, TemplateRef } from '@angular/core';
import type {
  CalendarDay,
  CalendarEvent,
  DayLayout,
  EventPlacement,
  EventPosition,
  VisibleRange,
  WeekdayName,
} from '../engine';
import type { CalendarI18n } from '../i18n';

/** Runtime shape check behind each `ngTemplateContextGuard`. */
function hasContextKey(ctx: unknown, key: string): boolean {
  return typeof ctx === 'object' && ctx !== null && key in ctx;
}

export interface CalToolbarContext {
  $implicit: { title: string; viewDate: Date; range: VisibleRange };
  prev: () => void;
  next: () => void;
  today: () => void;
  i18n: CalendarI18n;
}

export interface CalWeekdayHeaderContext {
  $implicit: WeekdayName;
  index: number;
}

export interface CalDayContext<T = unknown> {
  $implicit: CalendarDay;
  layout: DayLayout<T>;
  focused: boolean;
}

export interface CalDayNumberContext {
  $implicit: CalendarDay;
  label: string;
}

export interface CalEventContext<T = unknown> {
  $implicit: CalendarEvent<T>;
  placement: EventPlacement<T>;
  position: EventPosition;
  continuesBefore: boolean;
  continuesAfter: boolean;
  allDay: boolean;
  multiDay: boolean;
  day: CalendarDay;
  /** Local start time, or `undefined` for all-day and multi-day events. */
  timeLabel: string | undefined;
}

export interface CalMoreContext<T = unknown> {
  $implicit: number;
  count: number;
  day: CalendarDay;
  hidden: CalendarEvent<T>[];
}

export interface CalLoadingContext {
  i18n: CalendarI18n;
}

/** Replaces the toolbar's inner content. */
@Directive({ selector: 'ng-template[calToolbar]' })
export class CalToolbarDirective {
  readonly templateRef = inject<TemplateRef<CalToolbarContext>>(TemplateRef);

  static ngTemplateContextGuard(dir: CalToolbarDirective, ctx: unknown): ctx is CalToolbarContext {
    return hasContextKey(ctx, '$implicit');
  }
}

/** Replaces the inner content of each weekday header cell. */
@Directive({ selector: 'ng-template[calWeekdayHeader]' })
export class CalWeekdayHeaderDirective {
  readonly templateRef = inject<TemplateRef<CalWeekdayHeaderContext>>(TemplateRef);

  static ngTemplateContextGuard(dir: CalWeekdayHeaderDirective, ctx: unknown): ctx is CalWeekdayHeaderContext {
    return hasContextKey(ctx, '$implicit');
  }
}

/** Replaces the inner content of each day cell, including its events and "+N more". */
@Directive({ selector: 'ng-template[calDay]' })
export class CalDayDirective<T = unknown> {
  /** Only for inferring `T`: `[calDayOf]="events"`. */
  readonly calDayOf = input<readonly CalendarEvent<T>[]>();
  readonly templateRef = inject<TemplateRef<CalDayContext<T>>>(TemplateRef);

  static ngTemplateContextGuard<T>(dir: CalDayDirective<T>, ctx: unknown): ctx is CalDayContext<T> {
    return hasContextKey(ctx, '$implicit');
  }
}

/** Replaces the inner content of the day number. */
@Directive({ selector: 'ng-template[calDayNumber]' })
export class CalDayNumberDirective {
  readonly templateRef = inject<TemplateRef<CalDayNumberContext>>(TemplateRef);

  static ngTemplateContextGuard(dir: CalDayNumberDirective, ctx: unknown): ctx is CalDayNumberContext {
    return hasContextKey(ctx, '$implicit');
  }
}

/** Replaces the inner content of each event element. */
@Directive({ selector: 'ng-template[calEvent]' })
export class CalEventDirective<T = unknown> {
  /** Only for inferring `T`: `[calEventOf]="events"`. */
  readonly calEventOf = input<readonly CalendarEvent<T>[]>();
  readonly templateRef = inject<TemplateRef<CalEventContext<T>>>(TemplateRef);

  static ngTemplateContextGuard<T>(dir: CalEventDirective<T>, ctx: unknown): ctx is CalEventContext<T> {
    return hasContextKey(ctx, '$implicit');
  }
}

/** Replaces the inner content of the "+N more" link. */
@Directive({ selector: 'ng-template[calMore]' })
export class CalMoreDirective<T = unknown> {
  /** Only for inferring `T`: `[calMoreOf]="events"`. */
  readonly calMoreOf = input<readonly CalendarEvent<T>[]>();
  readonly templateRef = inject<TemplateRef<CalMoreContext<T>>>(TemplateRef);

  static ngTemplateContextGuard<T>(dir: CalMoreDirective<T>, ctx: unknown): ctx is CalMoreContext<T> {
    return hasContextKey(ctx, '$implicit');
  }
}

/** Replaces the inner content of the loading overlay. */
@Directive({ selector: 'ng-template[calLoading]' })
export class CalLoadingDirective {
  readonly templateRef = inject<TemplateRef<CalLoadingContext>>(TemplateRef);

  static ngTemplateContextGuard(dir: CalLoadingDirective, ctx: unknown): ctx is CalLoadingContext {
    return hasContextKey(ctx, 'i18n');
  }
}
