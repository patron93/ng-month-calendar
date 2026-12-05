import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { splitDateKey } from 'ng-month-calendar';

import { eventDateKey, formatDateKey } from '../../calendar-widget.helpers';
import { CalendarWidgetEvent, CalendarWidgetTab } from '../../calendar-widget.models';
import {
  CALENDAR_WIDGET_EVENTS_LABELS,
  TAB_ITEMS,
  TABS_SCROLL_EPSILON,
  TABS_SCROLL_STEP,
} from './calendar-widget-events.constants';

@Component({
  selector: 'pt-calendar-widget-events',
  templateUrl: './calendar-widget-events.component.html',
  styleUrls: ['./calendar-widget-events.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CalendarWidgetEventsComponent {
  events = input.required<readonly CalendarWidgetEvent[]>();
  activeTab = input.required<CalendarWidgetTab>();
  locale = input.required<string>();

  tabSelected = output<CalendarWidgetTab>();
  eventSelected = output<string>();

  protected readonly tabItems = TAB_ITEMS;
  protected readonly labels = CALENDAR_WIDGET_EVENTS_LABELS;
  protected readonly tabsEl = viewChild<ElementRef<HTMLElement>>('tabs');
  protected readonly canScrollTabs = signal(false);

  readonly #destroyRef = inject(DestroyRef);

  constructor() {
    afterNextRender(() => this.#observeTabsScroll());
  }

  protected dateOf(event: CalendarWidgetEvent): string {
    return eventDateKey(event);
  }

  protected badgeMonth(date: string): string {
    const locale = this.locale();

    return formatDateKey(date, locale, { month: 'short' }).toLocaleUpperCase(locale);
  }

  protected badgeDay(date: string): number {
    return splitDateKey(date).day;
  }

  protected scrollTabs(): void {
    this.tabsEl()?.nativeElement.scrollBy?.({ left: TABS_SCROLL_STEP, behavior: 'smooth' });
  }

  protected updateTabsScroll(): void {
    const el = this.tabsEl()?.nativeElement;

    const scrollEnd = el ? el.scrollWidth - TABS_SCROLL_EPSILON : 0;

    this.canScrollTabs.set(!!el && el.scrollLeft + el.clientWidth < scrollEnd);
  }

  #observeTabsScroll(): void {
    this.updateTabsScroll();

    const tabs = this.tabsEl()?.nativeElement;

    if (tabs && typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(() => this.updateTabsScroll());

      observer.observe(tabs);
      this.#destroyRef.onDestroy(() => observer.disconnect());
    }
  }
}
