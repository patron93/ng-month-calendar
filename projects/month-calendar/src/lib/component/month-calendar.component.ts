import { NgClass, NgTemplateOutlet } from '@angular/common';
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
  MultiDayMode,
  navigateMonth,
  OverflowMode,
  resolveFirstDayOfWeek,
  resolveTimeZone,
  startOfDayInstant,
  todayDate,
  VisibleRange,
  weekdayNames,
} from '../engine';
import { CALENDAR_I18N, CALENDAR_I18N_EN, CalendarI18n, mergeI18n } from '../i18n';
import {
  CalDayDirective,
  CalDayNumberDirective,
  CalEventDirective,
  CalLoadingDirective,
  CalMoreDirective,
  CalToolbarDirective,
  CalWeekdayHeaderDirective,
} from '../templates/template-directives';

export interface CalendarDayClick<T = unknown> {
  day: CalendarDay;
  events: CalendarEvent<T>[];
}

export interface CalendarEventClick<T = unknown> {
  event: CalendarEvent<T>;
  day: CalendarDay;
  placement: EventPlacement<T>;
}

export interface CalendarMoreClick<T = unknown> {
  day: CalendarDay;
  hidden: CalendarEvent<T>[];
}

export type CalendarClassValue = string | string[] | null | undefined;

function toClassList(value: CalendarClassValue): string[] {
  if (!value) {
    return [];
  }
  return Array.isArray(value) ? value : [value];
}

@Component({
  selector: 'cal-month-calendar',
  imports: [NgClass, NgTemplateOutlet],
  templateUrl: './month-calendar.component.html',
  styleUrl: './month-calendar.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  host: {
    class: 'cal-month',
    '[class.cal-month--overflow-more]': "overflow() === 'more'",
    '[class.cal-month--overflow-scroll]': "overflow() === 'scroll'",
    '[class.cal-month--overflow-expand]': "overflow() === 'expand'",
  },
})
export class MonthCalendarComponent<T = unknown> {
  private readonly clock = inject(CALENDAR_CLOCK);
  private readonly providerI18n = inject(CALENDAR_I18N, { optional: true });
  private readonly warned = new WeakSet<object>();
  private lastRangeKey: string | undefined;

  readonly viewDate = model<Date>(this.clock());
  readonly events = input<readonly CalendarEvent<T>[]>([]);
  readonly locale = input<string>(inject(LOCALE_ID));
  readonly firstDayOfWeek = input<DayOfWeek>();
  readonly timeZone = input<string>();
  readonly weeks = input<'fixed' | 'auto'>('fixed');
  readonly multiDayMode = input<MultiDayMode>('span');
  readonly overflow = input<OverflowMode>('more');
  readonly maxVisible = input(3);
  readonly loading = input(false);
  readonly dayClass = input<(day: CalendarDay) => CalendarClassValue>();
  readonly eventClass = input<(event: CalendarEvent<T>) => CalendarClassValue>();
  readonly i18n = input<Partial<CalendarI18n>>();

  readonly dayClick = output<CalendarDayClick<T>>();
  readonly eventClick = output<CalendarEventClick<T>>();
  readonly moreClick = output<CalendarMoreClick<T>>();
  readonly rangeChange = output<VisibleRange>();

  protected readonly toolbarTpl = contentChild(CalToolbarDirective);
  protected readonly weekdayTpl = contentChild(CalWeekdayHeaderDirective);
  protected readonly dayTpl = contentChild(CalDayDirective);
  protected readonly dayNumberTpl = contentChild(CalDayNumberDirective);
  protected readonly eventTpl = contentChild(CalEventDirective);
  protected readonly moreTpl = contentChild(CalMoreDirective);
  protected readonly loadingTpl = contentChild(CalLoadingDirective);

  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);

  private readonly timeZoneResolved = computed(() => resolveTimeZone(this.timeZone()));
  private readonly firstDay = computed<DayOfWeek>(
    () => this.firstDayOfWeek() ?? resolveFirstDayOfWeek(this.locale()),
  );
  private readonly numbers = computed(() => new Intl.NumberFormat(this.locale()));

  protected readonly i18nResolved = computed(() =>
    mergeI18n(CALENDAR_I18N_EN, this.providerI18n?.(), this.i18n()),
  );

  protected readonly view = computed(() =>
    createMonthView<T>({
      viewDate: this.viewDate(),
      events: this.events(),
      timeZone: this.timeZoneResolved(),
      locale: this.locale(),
      firstDayOfWeek: this.firstDayOfWeek(),
      weeks: this.weeks(),
      multiDayMode: this.multiDayMode(),
      overflow: this.overflow(),
      maxVisible: this.maxVisible(),
      now: this.clock(),
      onInvalid: (invalid) => this.warnInvalid(invalid),
    }),
  );

  /** First day (`YYYY-MM-01`) of the shown month; the focus resets when this changes. */
  private readonly shownMonthStart = computed<DateKey>(() => {
    const { year, month } = this.view().grid;
    return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-01`;
  });

  /**
   * Roving-tabindex target. Starts on today when it is in the shown month, else on the 1st, and
   * resets on every month change. A keyboard move sets it after `viewDate`, so it wins over the reset.
   */
  protected readonly focusedDate = linkedSignal<DateKey, DateKey>({
    source: this.shownMonthStart,
    computation: (monthStart) => {
      const today = todayDate(this.clock(), this.timeZoneResolved());
      return today.slice(0, 7) === monthStart.slice(0, 7) ? today : monthStart;
    },
  });

  protected readonly title = computed(() => {
    const { year, month } = this.view().grid;
    const monthNames = this.i18nResolved().monthNames;
    return monthNames
      ? `${monthNames[month - 1]} ${year}`
      : formatMonthTitle(year, month, this.locale(), this.timeZoneResolved());
  });

  protected readonly weekdays = computed(() => {
    const names = this.i18nResolved().weekdayNames;
    return weekdayNames(this.locale(), this.firstDay()).map((name) => ({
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
      const key = `${range.start}|${range.end}|${range.startInstant.getTime()}`;
      untracked(() => {
        if (key !== this.lastRangeKey) {
          this.lastRangeKey = key;
          this.rangeChange.emit(range);
        }
      });
    });
  }

  protected onGridKeydown(event: KeyboardEvent): void {
    const current = this.dateOfTarget(event.target) ?? this.focusedDate();
    const target = focusTarget(event.key, current, {
      firstDayOfWeek: this.firstDay(),
      rtl: this.hostElement.nativeElement.closest('[dir]')?.getAttribute('dir') === 'rtl',
    });
    if (target === null) {
      return;
    }
    event.preventDefault();
    this.moveFocus(target);
  }

  protected onCellKeydown(event: KeyboardEvent, layout: DayLayout<T>): void {
    // Only the cell itself: Enter on a child event or "+N" button is handled by that element.
    if (event.target !== event.currentTarget || (event.key !== 'Enter' && event.key !== ' ')) {
      return;
    }
    event.preventDefault();
    this.onDayClick(layout);
  }

  protected onEventKeydown(event: KeyboardEvent, placement: EventPlacement<T>, day: CalendarDay): void {
    if (event.key !== 'Enter' && event.key !== ' ') {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    this.emitEventClick(placement, day);
  }

  prev(): void {
    this.viewDate.set(navigateMonth(this.viewDate(), -1, this.timeZoneResolved()));
  }

  next(): void {
    this.viewDate.set(navigateMonth(this.viewDate(), 1, this.timeZoneResolved()));
  }

  today(): void {
    const timeZone = this.timeZoneResolved();
    this.viewDate.set(startOfDayInstant(todayDate(this.clock(), timeZone), timeZone));
  }

  protected dayClasses(day: CalendarDay): string[] {
    return toClassList(this.dayClass()?.(day));
  }

  protected eventClasses(event: CalendarEvent<T>): string[] {
    return [...toClassList(event.cssClass), ...toClassList(this.eventClass()?.(event))];
  }

  protected dayNumber(day: CalendarDay): string {
    return this.numbers().format(day.day);
  }

  protected isBar(placement: EventPlacement<T>): boolean {
    return placement.allDay || placement.multiDay;
  }

  protected timeLabel(placement: EventPlacement<T>): string | undefined {
    return placement.allDay ? undefined : formatTimeLabel(placement.startMinutes, this.locale());
  }

  protected eventLabel(placement: EventPlacement<T>): string {
    return this.i18nResolved().eventLabel({
      title: placement.event.title,
      timeLabel: this.timeLabel(placement),
      allDay: placement.allDay,
    });
  }

  protected onDayClick(layout: DayLayout<T>): void {
    this.dayClick.emit({ day: layout.day, events: layout.events.map((placement) => placement.event) });
  }

  protected onEventClick(event: MouseEvent, placement: EventPlacement<T>, day: CalendarDay): void {
    event.stopPropagation();
    this.emitEventClick(placement, day);
  }

  protected hiddenEvents(layout: DayLayout<T>): CalendarEvent<T>[] {
    return layout.hidden.map((placement) => placement.event);
  }

  protected onMoreClick(event: MouseEvent, layout: DayLayout<T>): void {
    event.stopPropagation();
    this.moreClick.emit({ day: layout.day, hidden: this.hiddenEvents(layout) });
  }

  private emitEventClick(placement: EventPlacement<T>, day: CalendarDay): void {
    this.eventClick.emit({ event: placement.event, day, placement });
  }

  /** Moves the roving focus; switches the shown month first when the target lies outside it. */
  private moveFocus(target: DateKey): void {
    if (target.slice(0, 7) !== this.shownMonthStart().slice(0, 7)) {
      this.viewDate.set(startOfDayInstant(target, this.timeZoneResolved()));
    }
    this.focusedDate.set(target);
    afterNextRender(() => this.cellElement(target)?.focus(), { injector: this.injector });
  }

  private cellElement(date: DateKey): HTMLElement | null {
    return this.hostElement.nativeElement.querySelector<HTMLElement>(`[data-date="${date}"]`);
  }

  private dateOfTarget(target: EventTarget | null): DateKey | null {
    if (!target || !('closest' in target)) {
      return null;
    }
    const cell = (target as Element).closest<HTMLElement>('[data-date]');
    return cell?.dataset['date'] ?? null;
  }

  protected dayLabel(layout: DayLayout<T>): string {
    return this.i18nResolved().dayLabel(formatDayLabelDate(layout.day.date, this.locale()), layout.events.length);
  }

  private warnInvalid(invalid: InvalidEvent<T>): void {
    if (!isDevMode() || this.warned.has(invalid.event)) {
      return;
    }
    this.warned.add(invalid.event);
    console.warn(`[cal-month-calendar] Skipped event "${invalid.event.id}": ${invalid.reason}.`);
  }
}
