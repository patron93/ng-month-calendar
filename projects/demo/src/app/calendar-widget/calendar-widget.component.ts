import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  input,
  signal,
  viewChild,
} from '@angular/core';
import {
  CALENDAR_CLOCK,
  CalDayDirective,
  CalendarDayClick,
  CalToolbarDirective,
  CalWeekdayHeaderDirective,
  DayLayout,
  MonthCalendarComponent,
  VisibleRange,
} from 'ng-month-calendar';
import { localKey } from '../demo-utils';
import { generateWidgetEvents, isListedKind, ListedKind, WidgetEvent, WidgetPayload } from './calendar-widget.data';

export type WidgetTab = 'all' | ListedKind;

export interface DayInfo {
  vacation: boolean;
  planned: boolean;
  dots: ListedKind[];
}

const DOT_ORDER: readonly ListedKind[] = ['event', 'learning', 'holiday'];
const POPOVER_WIDTH = 260;
const POPOVER_GAP = 6;
const VIEWPORT_MARGIN = 8;

/** Which flags and marker dots a day shows, from the events covering it. */
export function dayInfoOf(events: readonly WidgetEvent[]): DayInfo {
  const kinds = new Set(events.map((event) => event.data?.kind));
  return {
    vacation: kinds.has('vacation'),
    planned: kinds.has('planned-vacation'),
    dots: DOT_ORDER.filter((kind) => kinds.has(kind)),
  };
}

/** Events whose all-day span covers the date key. */
export function eventsOnDate(events: readonly WidgetEvent[], date: string): WidgetEvent[] {
  return events.filter((event) => {
    const start = String(event.start).slice(0, 10);
    const end = event.end ? String(event.end).slice(0, 10) : start;
    return start <= date && date <= end;
  });
}

@Component({
  selector: 'app-calendar-widget',
  imports: [MonthCalendarComponent, CalToolbarDirective, CalWeekdayHeaderDirective, CalDayDirective],
  templateUrl: './calendar-widget.component.html',
  styleUrl: './calendar-widget.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:pointerdown)': 'onDocumentPointerDown($event)',
    '(document:keydown.escape)': 'onEscape()',
    '(window:resize)': 'closePopover()',
    '(window:scroll)': 'closePopover()',
  },
})
export class CalendarWidgetComponent {
  readonly locale = input('en-US');

  private readonly clock = inject(CALENDAR_CLOCK);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);

  protected readonly tabsEl = viewChild<ElementRef<HTMLElement>>('tabs');
  protected readonly popoverEl = viewChild<ElementRef<HTMLElement>>('popover');

  protected readonly viewDate = signal(this.clock());
  protected readonly range = signal<VisibleRange | undefined>(undefined);
  protected readonly activeTab = signal<WidgetTab>('all');
  protected readonly canScrollTabs = signal(false);
  readonly selectedDate = signal<string | null>(null);

  protected readonly tabItems: readonly { id: WidgetTab; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'event', label: 'Events' },
    { id: 'learning', label: 'L&D Events' },
    { id: 'holiday', label: 'Holidays' },
  ];
  protected readonly legend: readonly { kind: string; label: string }[] = [
    { kind: 'event', label: 'Events' },
    { kind: 'learning', label: 'L&D Events' },
    { kind: 'holiday', label: 'Holidays' },
    { kind: 'vacation', label: 'Vacation' },
    { kind: 'planned', label: 'Planned vacation' },
  ];

  protected readonly events = computed<WidgetEvent[]>(() => {
    const range = this.range();
    return range ? generateWidgetEvents(range.start, range.end) : [];
  });

  private readonly monthKey = computed(() => localKey(this.viewDate()).slice(0, 7));

  protected readonly listedEvents = computed(() => {
    const month = this.monthKey();
    const tab = this.activeTab();
    return this.events()
      .filter((event) => isListedKind(event.data?.kind) && String(event.start).slice(0, 7) === month)
      .filter((event) => tab === 'all' || event.data?.kind === tab)
      .sort((a, b) => String(a.start).localeCompare(String(b.start)) || a.title.localeCompare(b.title));
  });

  protected readonly popoverTitle = computed(() => {
    const date = this.selectedDate();
    return date ? this.formatDate(date, { dateStyle: 'full' }) : '';
  });

  protected readonly popoverDay = computed(() => {
    const date = this.selectedDate();
    if (!date) {
      return { items: [] as WidgetEvent[], vacation: false, planned: false };
    }
    const covering = eventsOnDate(this.events(), date);
    const info = dayInfoOf(covering);
    return {
      items: covering
        .filter((event) => isListedKind(event.data?.kind))
        .sort((a, b) => a.title.localeCompare(b.title)),
      vacation: info.vacation,
      planned: info.planned,
    };
  });

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      this.updateTabsScroll();
      const tabs = this.tabsEl()?.nativeElement;
      if (tabs && typeof ResizeObserver !== 'undefined') {
        const observer = new ResizeObserver(() => this.updateTabsScroll());
        observer.observe(tabs);
        destroyRef.onDestroy(() => observer.disconnect());
      }
    });
  }

  protected dayInfo(layout: DayLayout<WidgetPayload>): DayInfo {
    return dayInfoOf(layout.events.map((placement) => placement.event));
  }

  protected dateOf(event: WidgetEvent): string {
    return String(event.start).slice(0, 10);
  }

  protected weekdayLabel(short: string): string {
    return short.slice(0, 2);
  }

  protected badgeMonth(date: string): string {
    const locale = this.locale();
    return this.formatDate(date, { month: 'short' }).toLocaleUpperCase(locale);
  }

  protected badgeDay(date: string): number {
    return Number(date.slice(8, 10));
  }

  protected onRangeChange(range: VisibleRange): void {
    this.range.set(range);
    this.closePopover();
  }

  protected setTab(tab: WidgetTab): void {
    this.activeTab.set(tab);
  }

  protected scrollTabs(): void {
    this.tabsEl()?.nativeElement.scrollBy?.({ left: 120, behavior: 'smooth' });
  }

  protected updateTabsScroll(): void {
    const el = this.tabsEl()?.nativeElement;
    this.canScrollTabs.set(!!el && el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
  }

  protected onDayClick(click: CalendarDayClick<WidgetPayload>): void {
    this.toggleDay(click.day.date);
  }

  protected onListClick(date: string): void {
    this.openPopover(date);
  }

  protected onDocumentPointerDown(event: Event): void {
    if (!this.selectedDate()) {
      return;
    }
    const target = event.target as Node | null;
    const popover = this.popoverEl()?.nativeElement;
    const calendar = this.host.nativeElement.querySelector('cal-month-calendar');
    if (target && (popover?.contains(target) || calendar?.contains(target))) {
      return;
    }
    this.closePopover();
  }

  protected onEscape(): void {
    const date = this.selectedDate();
    if (!date) {
      return;
    }
    this.closePopover();
    this.cellFor(date)?.focus();
  }

  protected closePopover(): void {
    if (this.selectedDate() === null) {
      return;
    }
    this.selectedDate.set(null);
    this.popoverEl()?.nativeElement.hidePopover?.();
  }

  private toggleDay(date: string): void {
    if (this.selectedDate() === date) {
      this.closePopover();
    } else {
      this.openPopover(date);
    }
  }

  private openPopover(date: string): void {
    const wasOpen = this.selectedDate() !== null;
    this.selectedDate.set(date);
    const popover = this.popoverEl()?.nativeElement;
    if (!popover) {
      return;
    }
    if (!wasOpen) {
      popover.showPopover?.();
    }
    this.place(date);
    afterNextRender(() => this.place(date), { injector: this.injector });
  }

  private place(date: string): void {
    const popover = this.popoverEl()?.nativeElement;
    const cell = this.cellFor(date);
    if (!popover || !cell) {
      return;
    }
    const rect = cell.getBoundingClientRect();
    const width = POPOVER_WIDTH;
    const height = popover.offsetHeight;
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const center = rect.left + rect.width / 2 - width / 2;
    const left = Math.max(VIEWPORT_MARGIN, Math.min(center, viewportWidth - width - VIEWPORT_MARGIN));
    let top = rect.bottom + POPOVER_GAP;
    if (top + height > viewportHeight - VIEWPORT_MARGIN && rect.top - POPOVER_GAP - height >= VIEWPORT_MARGIN) {
      top = rect.top - POPOVER_GAP - height;
    }
    popover.style.left = `${left}px`;
    popover.style.top = `${Math.max(VIEWPORT_MARGIN, top)}px`;
  }

  private cellFor(date: string): HTMLElement | null {
    return this.host.nativeElement.querySelector<HTMLElement>(`[data-date="${date}"]`);
  }

  private formatDate(date: string, options: Intl.DateTimeFormatOptions): string {
    return new Intl.DateTimeFormat(this.locale(), { ...options, timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`));
  }
}
