import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  isDevMode,
  LOCALE_ID,
  linkedSignal,
  model,
  output,
  untracked,
  ViewEncapsulation,
} from '@angular/core';

import { CALENDAR_CLOCK } from '../clock';
import {
  PtDayDirective,
  PtDayNumberDirective,
  PtEventDirective,
  PtLoadingDirective,
  PtMoreDirective,
  PtToolbarDirective,
  PtWeekdayHeaderDirective,
} from '../directives';
import {
  CalendarDay,
  CalendarEvent,
  createMonthView,
  DateKey,
  DayLayout,
  DayOfWeek,
  EventPlacement,
  focusTarget,
  formatDayLabelDate,
  formatMonthTitle,
  formatTimeLabel,
  InvalidEvent,
  KeyboardKey,
  MultiDayMode,
  navigateMonth,
  OverflowMode,
  resolveFirstDayOfWeek,
  resolveTimeZone,
  startOfDayInstant,
  todayDate,
  VisibleRange,
  WeeksMode,
  toDateKey,
  weekdayNames,
} from '../engine';
import { DEFAULT_MAX_VISIBLE } from '../engine/engine.constants';
import { CALENDAR_I18N, CALENDAR_I18N_EN, CalendarI18n, mergeI18n } from '../i18n';
import {
  DATE_ATTRIBUTE_SELECTOR,
  DATE_DATASET_KEY,
  DIR_ATTRIBUTE,
  DIR_SELECTOR,
  FIRST_DAY_OF_MONTH,
  MONTH_KEY_LENGTH,
  NEXT_MONTH_DELTA,
  PREVIOUS_MONTH_DELTA,
  RANGE_KEY_SEPARATOR,
  RTL_DIRECTION,
  WARNING_PREFIX,
} from './month-calendar.constants';
import { toClassList } from './month-calendar.helpers';
import type {
  CalendarClassValue,
  CalendarDayClick,
  CalendarEventClick,
  CalendarMoreClick,
} from './month-calendar.models';

@Component({
  selector: 'pt-month-calendar',
  imports: [
    NgTemplateOutlet,
  ],
  templateUrl: './month-calendar.component.html',
  styleUrl: './month-calendar.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  host: {
    class: 'pt-month-calendar',
    '[class.pt-month-calendar_overflow-more]': 'overflow() === OverflowMode.More',
    '[class.pt-month-calendar_overflow-scroll]': 'overflow() === OverflowMode.Scroll',
    '[class.pt-month-calendar_overflow-expand]': 'overflow() === OverflowMode.Expand',
  },
})
export class MonthCalendarComponent<T = unknown> {
  readonly #clock = inject(CALENDAR_CLOCK);
  readonly #providerI18n = inject(CALENDAR_I18N, { optional: true });
  readonly #warned = new WeakSet<object>();
  #lastRangeKey: string | undefined;

  readonly viewDate = model<Date>(this.#clock());
  readonly events = input<readonly CalendarEvent<T>[]>([]);
  readonly locale = input<string>(inject(LOCALE_ID));
  readonly firstDayOfWeek = input<DayOfWeek>();
  readonly timeZone = input<string>();
  readonly weeks = input<WeeksMode>(WeeksMode.Fixed);
  readonly multiDayMode = input<MultiDayMode>(MultiDayMode.Span);
  readonly overflow = input<OverflowMode>(OverflowMode.More);
  readonly maxVisible = input(DEFAULT_MAX_VISIBLE);
  readonly isLoading = input(false);
  readonly dayClass = input<(day: CalendarDay) => CalendarClassValue>();
  readonly eventClass = input<(event: CalendarEvent<T>) => CalendarClassValue>();
  readonly i18n = input<Partial<CalendarI18n>>();

  readonly dayClick = output<CalendarDayClick<T>>();
  readonly eventClick = output<CalendarEventClick<T>>();
  readonly moreClick = output<CalendarMoreClick<T>>();
  readonly rangeChange = output<VisibleRange>();

  protected readonly OverflowMode = OverflowMode;
  protected readonly MultiDayMode = MultiDayMode;

  protected readonly toolbarTemplate = contentChild(PtToolbarDirective);
  protected readonly weekdayTemplate = contentChild(PtWeekdayHeaderDirective);
  protected readonly dayTemplate = contentChild(PtDayDirective);
  protected readonly dayNumberTemplate = contentChild(PtDayNumberDirective);
  protected readonly eventTemplate = contentChild(PtEventDirective);
  protected readonly moreTemplate = contentChild(PtMoreDirective);
  protected readonly loadingTemplate = contentChild(PtLoadingDirective);

  readonly #hostElement = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly #injector = inject(Injector);

  readonly #timeZoneResolved = computed(() => resolveTimeZone(this.timeZone()));
  readonly #firstDay = computed<DayOfWeek>(
    () => this.firstDayOfWeek() ?? resolveFirstDayOfWeek(this.locale()),
  );
  readonly #numbers = computed(() => new Intl.NumberFormat(this.locale()));

  protected readonly i18nResolved = computed(() =>
    mergeI18n(CALENDAR_I18N_EN, this.#providerI18n?.(), this.i18n()),
  );

  protected readonly view = computed(() =>
    createMonthView<T>({
      viewDate: this.viewDate(),
      events: this.events(),
      timeZone: this.#timeZoneResolved(),
      locale: this.locale(),
      firstDayOfWeek: this.firstDayOfWeek(),
      weeks: this.weeks(),
      multiDayMode: this.multiDayMode(),
      overflow: this.overflow(),
      maxVisible: this.maxVisible(),
      now: this.#clock(),
      onInvalid: (invalid) => this.#warnInvalid(invalid),
    }),
  );

  /** First day (`YYYY-MM-01`) of the shown month; the focus resets when this changes. */
  readonly #shownMonthStart = computed<DateKey>(() => {
    const { year, month } = this.view().grid;
    return toDateKey(year, month, FIRST_DAY_OF_MONTH);
  });

  /**
   * Roving-tabindex target. Starts on today when it is in the shown month, else on the 1st, and
   * resets on every month change. A keyboard move sets it after `viewDate`, so it wins over
   * the reset.
   */
  protected readonly focusedDate = linkedSignal<DateKey, DateKey>({
    source: this.#shownMonthStart,
    computation: (monthStart) => {
      const today = todayDate(this.#clock(), this.#timeZoneResolved());
      const todayMonth = today.slice(0, MONTH_KEY_LENGTH);
      return todayMonth === monthStart.slice(0, MONTH_KEY_LENGTH) ? today : monthStart;
    },
  });

  protected readonly title = computed(() => {
    const { year, month } = this.view().grid;
    const monthNames = this.i18nResolved().monthNames;
    return monthNames
      ? `${monthNames[month - 1]} ${year}`
      : formatMonthTitle(year, month, this.locale(), this.#timeZoneResolved());
  });

  protected readonly weekdays = computed(() => {
    const names = this.i18nResolved().weekdayNames;
    return weekdayNames(this.locale(), this.#firstDay()).map((name) => ({
      ...name,
      narrow: names?.narrow?.[name.dayOfWeek] ?? name.narrow,
      short: names?.short?.[name.dayOfWeek] ?? name.short,
      long: names?.long?.[name.dayOfWeek] ?? name.long,
    }));
  });

  protected readonly toolbarContext = computed(() => ({
    $implicit: { title: this.title(), viewDate: this.viewDate(), range: this.view().range },
    prev: () => this.prev(),
    next: () => this.next(),
    today: () => this.today(),
    i18n: this.i18nResolved(),
  }));

  constructor() {
    effect(() => {
      const range = this.view().range;
      const rangeKey = [range.start, range.end, range.startInstant.getTime()].join(
        RANGE_KEY_SEPARATOR,
      );
      untracked(() => {
        if (rangeKey !== this.#lastRangeKey) {
          this.#lastRangeKey = rangeKey;
          this.rangeChange.emit(range);
        }
      });
    });
  }

  prev(): void {
    const date = navigateMonth(this.viewDate(), PREVIOUS_MONTH_DELTA, this.#timeZoneResolved());
    this.viewDate.set(date);
  }

  next(): void {
    const date = navigateMonth(this.viewDate(), NEXT_MONTH_DELTA, this.#timeZoneResolved());
    this.viewDate.set(date);
  }

  today(): void {
    const timeZone = this.#timeZoneResolved();
    this.viewDate.set(startOfDayInstant(todayDate(this.#clock(), timeZone), timeZone));
  }

  protected onGridKeydown(event: KeyboardEvent): void {
    const current = this.#dateOfTarget(event.target) ?? this.focusedDate();
    const target = focusTarget(event.key, current, {
      firstDayOfWeek: this.#firstDay(),
      isRtl: this.#isRtl(),
    });
    if (target === null) {
      return;
    }
    event.preventDefault();
    this.#moveFocus(target);
  }

  protected onCellKeydown(event: KeyboardEvent, layout: DayLayout<T>): void {
    // Only the cell itself: Enter on a child event or "+N" button is handled by that element.
    if (
      event.target !== event.currentTarget ||
      (event.key !== KeyboardKey.Enter && event.key !== KeyboardKey.Space)
    ) {
      return;
    }
    event.preventDefault();
    this.onDayClick(layout);
  }

  protected onEventKeydown(
    event: KeyboardEvent,
    placement: EventPlacement<T>,
    day: CalendarDay,
  ): void {
    if (event.key !== KeyboardKey.Enter && event.key !== KeyboardKey.Space) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    this.#emitEventClick(placement, day);
  }

  protected dayClasses(day: CalendarDay): string[] {
    return toClassList(this.dayClass()?.(day));
  }

  protected eventClasses(event: CalendarEvent<T>): string[] {
    return [...toClassList(event.cssClass), ...toClassList(this.eventClass()?.(event))];
  }

  protected dayNumber(day: CalendarDay): string {
    return this.#numbers().format(day.day);
  }

  protected isBar(placement: EventPlacement<T>): boolean {
    return placement.isAllDay || placement.isMultiDay;
  }

  protected timeLabel(placement: EventPlacement<T>): string | undefined {
    return placement.isAllDay ? undefined : formatTimeLabel(placement.startMinutes, this.locale());
  }

  protected eventLabel(placement: EventPlacement<T>): string {
    return this.i18nResolved().eventLabel({
      title: placement.event.title,
      timeLabel: this.timeLabel(placement),
      isAllDay: placement.isAllDay,
    });
  }

  protected onDayClick(layout: DayLayout<T>): void {
    this.dayClick.emit({
      day: layout.day,
      events: layout.events.map((placement) => placement.event),
    });
  }

  protected onEventClick(event: MouseEvent, placement: EventPlacement<T>, day: CalendarDay): void {
    event.stopPropagation();
    this.#emitEventClick(placement, day);
  }

  protected hiddenEvents(layout: DayLayout<T>): CalendarEvent<T>[] {
    return layout.hidden.map((placement) => placement.event);
  }

  protected onMoreClick(event: MouseEvent, layout: DayLayout<T>): void {
    event.stopPropagation();
    this.moreClick.emit({ day: layout.day, hidden: this.hiddenEvents(layout) });
  }

  protected dayLabel(layout: DayLayout<T>): string {
    const label = formatDayLabelDate(layout.day.date, this.locale());
    return this.i18nResolved().dayLabel(label, layout.events.length);
  }

  #emitEventClick(placement: EventPlacement<T>, day: CalendarDay): void {
    this.eventClick.emit({ event: placement.event, day, placement });
  }

  #isRtl(): boolean {
    const host = this.#hostElement.nativeElement;
    return host.closest(DIR_SELECTOR)?.getAttribute(DIR_ATTRIBUTE) === RTL_DIRECTION;
  }

  /** Moves the roving focus; switches the shown month first when the target lies outside it. */
  #moveFocus(target: DateKey): void {
    const targetMonth = target.slice(0, MONTH_KEY_LENGTH);
    if (targetMonth !== this.#shownMonthStart().slice(0, MONTH_KEY_LENGTH)) {
      this.viewDate.set(startOfDayInstant(target, this.#timeZoneResolved()));
    }
    this.focusedDate.set(target);
    afterNextRender(() => this.#cellElement(target)?.focus(), { injector: this.#injector });
  }

  #cellElement(date: DateKey): HTMLElement | null {
    return this.#hostElement.nativeElement.querySelector<HTMLElement>(`[data-date="${date}"]`);
  }

  #dateOfTarget(target: EventTarget | null): DateKey | null {
    if (!target || !('closest' in target)) {
      return null;
    }
    const cell = (target as Element).closest<HTMLElement>(DATE_ATTRIBUTE_SELECTOR);
    return cell?.dataset[DATE_DATASET_KEY] ?? null;
  }

  #warnInvalid(invalid: InvalidEvent<T>): void {
    if (!isDevMode() || this.#warned.has(invalid.event)) {
      return;
    }
    this.#warned.add(invalid.event);
    console.warn(`${WARNING_PREFIX} Skipped event "${invalid.event.id}": ${invalid.reason}.`);
  }
}
