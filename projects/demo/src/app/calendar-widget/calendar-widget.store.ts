import { computed, inject, Injectable, linkedSignal, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';

import { CALENDAR_CLOCK, VisibleRange } from 'ng-month-calendar';

import { CALENDAR_WIDGET_API } from './api';
import { EMPTY_POPOVER_DAY, TAB_KINDS } from './calendar-widget.constants';
import {
  compareByStartAndTitle,
  compareByTitle,
  dayInfoOf,
  eventMonthKey,
  eventsOnDate,
  isListedKind,
  monthKeyOf,
} from './calendar-widget.helpers';
import { CalendarWidgetEvent, CalendarWidgetTab } from './calendar-widget.models';

@Injectable()
export class CalendarWidgetStore {
  readonly #api = inject(CALENDAR_WIDGET_API);
  readonly #clock = inject(CALENDAR_CLOCK);

  readonly viewDate = signal(this.#clock());
  readonly range = signal<VisibleRange | undefined>(undefined);
  readonly activeTab = signal(CalendarWidgetTab.All);
  readonly selectedDate = signal<string | null>(null);

  readonly #getEventsReq = rxResource({
    params: () => this.range(),
    stream: ({ params }) => this.#api.getEvents({ start: params.start, end: params.end }),
  });

  /** Keeps the previous events while a new range loads, so the grid does not flicker. */
  readonly events = linkedSignal<CalendarWidgetEvent[] | undefined, CalendarWidgetEvent[]>({
    source: () => this.#getEventsReq.value()?.events,
    computation: (events, previous) => events ?? previous?.value ?? [],
  });

  readonly listedEvents = computed(() => {
    const month = monthKeyOf(this.viewDate());
    const tabKind = TAB_KINDS[this.activeTab()];

    return this.events()
      .filter(event => isListedKind(event.data?.kind) && eventMonthKey(event) === month)
      .filter(event => tabKind === null || event.data?.kind === tabKind)
      .sort(compareByStartAndTitle);
  });

  readonly popoverDay = computed(() => {
    const date = this.selectedDate();

    if (!date) {
      return EMPTY_POPOVER_DAY;
    }

    const covering = eventsOnDate(this.events(), date);
    const info = dayInfoOf(covering);

    return {
      items: covering.filter(event => isListedKind(event.data?.kind)).sort(compareByTitle),
      isVacation: info.isVacation,
      isPlanned: info.isPlanned,
    };
  });

  setRange(range: VisibleRange): void {
    this.range.set(range);
    this.closeDay();
  }

  selectTab(tab: CalendarWidgetTab): void {
    this.activeTab.set(tab);
  }

  openDay(date: string): void {
    this.selectedDate.set(date);
  }

  toggleDay(date: string): void {
    if (this.selectedDate() === date) {
      this.closeDay();
    } else {
      this.openDay(date);
    }
  }

  closeDay(): void {
    this.selectedDate.set(null);
  }
}
