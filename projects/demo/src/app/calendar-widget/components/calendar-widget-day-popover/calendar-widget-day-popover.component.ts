import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  output,
  viewChild,
} from '@angular/core';

import { formatDateKey } from '../../calendar-widget.helpers';
import { CalendarWidgetPopoverDay } from '../../calendar-widget.models';
import {
  CALENDAR_SELECTOR,
  CALENDAR_WIDGET_DAY_POPOVER_LABELS,
} from './calendar-widget-day-popover.constants';
import { dayCellSelector, popoverPositionOf } from './calendar-widget-day-popover.helpers';

@Component({
  selector: 'pt-calendar-widget-day-popover',
  templateUrl: './calendar-widget-day-popover.component.html',
  styleUrls: ['./calendar-widget-day-popover.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:pointerdown)': 'handleDocumentPointerDown($event)',
    '(document:keydown.escape)': 'handleEscape()',
    '(window:resize)': 'requestClose()',
    '(window:scroll)': 'requestClose()',
  },
})
export class CalendarWidgetDayPopoverComponent {
  date = input<string | null>(null);
  day = input.required<CalendarWidgetPopoverDay>();
  locale = input.required<string>();

  closed = output<void>();

  protected readonly labels = CALENDAR_WIDGET_DAY_POPOVER_LABELS;
  protected readonly popoverEl = viewChild<ElementRef<HTMLElement>>('popover');
  protected readonly title = computed(() => {
    const date = this.date();

    return date ? formatDateKey(date, this.locale(), { dateStyle: 'full' }) : '';
  });

  readonly #host = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly #injector = inject(Injector);
  #isShown = false;

  constructor() {
    effect(() => this.#sync(this.date()));
  }

  protected handleDocumentPointerDown(event: Event): void {
    if (!this.date()) {
      return;
    }

    const target = event.target as Node | null;
    const calendar = this.#scope().querySelector(CALENDAR_SELECTOR);

    const popover = this.popoverEl()?.nativeElement;

    if (target && (popover?.contains(target) || calendar?.contains(target))) {
      return;
    }

    this.closed.emit();
  }

  protected handleEscape(): void {
    const date = this.date();

    if (!date) {
      return;
    }

    this.closed.emit();
    this.#cellFor(date)?.focus();
  }

  protected requestClose(): void {
    if (this.date()) {
      this.closed.emit();
    }
  }

  /** The widget element that holds both the calendar and this popover. */
  #scope(): HTMLElement {
    return this.#host.nativeElement.parentElement ?? this.#host.nativeElement;
  }

  #sync(date: string | null): void {
    const popover = this.popoverEl()?.nativeElement;

    if (!popover) {
      return;
    }

    if (date === null) {
      if (this.#isShown) {
        popover.hidePopover?.();
        this.#isShown = false;
      }

      return;
    }

    if (!this.#isShown) {
      popover.showPopover?.();
      this.#isShown = true;
    }

    this.#place(date);
    afterNextRender(() => this.#place(date), { injector: this.#injector });
  }

  #place(date: string): void {
    const popover = this.popoverEl()?.nativeElement;
    const cell = this.#cellFor(date);

    if (!popover || !cell) {
      return;
    }

    const position = popoverPositionOf(
      cell.getBoundingClientRect(),
      popover.offsetHeight,
      window.innerWidth,
      window.innerHeight,
    );

    popover.style.left = `${position.left}px`;
    popover.style.top = `${position.top}px`;
  }

  #cellFor(date: string): HTMLElement | null {
    return this.#scope().querySelector<HTMLElement>(dayCellSelector(date));
  }
}
