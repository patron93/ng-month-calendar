import { Component, computed, inject, resource, signal } from '@angular/core';
import {
  CALENDAR_CLOCK,
  CALENDAR_I18N_EN,
  CALENDAR_I18N_PL,
  CALENDAR_I18N_RU,
  CalDayNumberDirective,
  CalendarEvent,
  CalendarI18n,
  CalEventDirective,
  CalMoreDirective,
  CalToolbarDirective,
  MonthCalendarComponent,
  VisibleRange,
} from 'ng-month-calendar';
import { calendarDictionary } from './app.config';

type Language = 'en' | 'ru' | 'pl';
type Kind = 'meeting' | 'release' | 'offsite';
interface Payload {
  kind: Kind;
}
type DemoEvent = CalendarEvent<Payload>;

const DICTIONARIES: Record<Language, CalendarI18n> = {
  en: CALENDAR_I18N_EN,
  ru: CALENDAR_I18N_RU,
  pl: CALENDAR_I18N_PL,
};
const LOCALES: Record<Language, 'en-US' | 'ru' | 'pl'> = { en: 'en-US', ru: 'ru', pl: 'pl' };

/** Adds calendar days to a `YYYY-MM-DD` key; UTC arithmetic keeps DST out of it. */
function addDays(key: string, days: number): string {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}

function localKey(date: Date): string {
  return new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())).toISOString().slice(0, 10);
}

/** FNV-1a hash of a string, used as the PRNG seed. */
function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  }
  return h >>> 0;
}

/** Small deterministic PRNG (mulberry32) returning values in [0, 1). */
function seededRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Fake backend: the same visible range always yields the same events, after 300 ms. */
function fakeFetch(range: VisibleRange): Promise<DemoEvent[]> {
  return new Promise((resolve) => setTimeout(() => resolve(seededEvents(range.start)), 300));
}

function seededEvents(start: string): DemoEvent[] {
  const random = seededRandom(hash(start));
  const events: DemoEvent[] = [];
  for (let offset = 0; offset < 42; offset++) {
    const day = addDays(start, offset);
    if (random() < 0.45) {
      events.push({
        id: `${day}-standup`,
        title: 'Standup',
        start: `${day}T09:30:00`,
        end: `${day}T10:00:00`,
        color: '#0ea5e9',
        data: { kind: 'meeting' },
      });
    }
    if (random() < 0.08) {
      events.push({
        id: `${day}-release`,
        title: 'Release',
        start: day,
        color: '#16a34a',
        textColor: '#ffffff',
        data: { kind: 'release' },
      });
    }
    if (random() < 0.05) {
      events.push({
        id: `${day}-offsite`,
        title: 'Team offsite',
        start: day,
        end: addDays(day, 2),
        color: '#a855f7',
        textColor: '#ffffff',
        data: { kind: 'offsite' },
      });
    }
  }
  return events;
}

/** Hand-written events relative to today, for the template and edge-data examples. */
function templateEvents(today: string): DemoEvent[] {
  return [
    { id: 't-standup-0', title: 'Standup', start: `${today}T09:30:00`, end: `${today}T10:00:00`, data: { kind: 'meeting' } },
    { id: 't-standup-1', title: 'Standup', start: `${addDays(today, 1)}T09:30:00`, end: `${addDays(today, 1)}T10:00:00`, data: { kind: 'meeting' } },
    { id: 't-standup-2', title: 'Standup', start: `${addDays(today, 1)}T11:00:00`, end: `${addDays(today, 1)}T11:30:00`, data: { kind: 'meeting' } },
    { id: 't-standup-3', title: 'Standup', start: `${addDays(today, 1)}T14:00:00`, end: `${addDays(today, 1)}T14:30:00`, data: { kind: 'meeting' } },
    { id: 't-release', title: 'Release', start: addDays(today, 2), data: { kind: 'release' } },
    { id: 't-offsite', title: 'Team offsite', start: addDays(today, 3), end: addDays(today, 5), data: { kind: 'offsite' } },
  ];
}

function edgeEvents(today: string): DemoEvent[] {
  const night = addDays(today, 8);
  return [
    { id: 'e-standup', title: 'Standup', start: `${addDays(today, 1)}T09:30:00`, end: `${addDays(today, 1)}T10:00:00`, data: { kind: 'meeting' } },
    { id: 'e-release', title: 'Release', start: addDays(today, 1), data: { kind: 'release' } },
    { id: 'e-offsite', title: 'Team offsite', start: addDays(today, 1), end: addDays(today, 2), data: { kind: 'offsite' } },
    // end < start: skipped, with a dev-mode warning.
    { id: 'e-invalid', title: 'Release', start: addDays(today, 6), end: addDays(today, 4), data: { kind: 'release' } },
    // Ends exactly at 00:00 the next day: shown on its start day only.
    { id: 'e-midnight', title: 'Standup', start: `${night}T22:00:00`, end: `${addDays(night, 1)}T00:00:00`, data: { kind: 'meeting' } },
  ];
}

@Component({
  selector: 'app-root',
  imports: [MonthCalendarComponent, CalEventDirective, CalMoreDirective, CalDayNumberDirective, CalToolbarDirective],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private readonly clock = inject(CALENDAR_CLOCK);
  private readonly today = localKey(this.clock());

  protected readonly languages: readonly Language[] = ['en', 'ru', 'pl'];
  protected readonly language = signal<Language>('en');
  protected readonly locale = computed(() => LOCALES[this.language()]);
  protected readonly dir = signal<'ltr' | 'rtl'>('ltr');
  protected readonly dark = signal(false);

  // Example 1: lazy loading driven by rangeChange.
  protected readonly lazyMonth = signal(this.clock());
  readonly range = signal<VisibleRange | undefined>(undefined);
  protected readonly eventsResource = resource<DemoEvent[], VisibleRange | undefined>({
    params: () => this.range(),
    loader: ({ params }) => fakeFetch(params),
  });
  protected readonly events = computed(() => this.eventsResource.value() ?? []);
  protected readonly loading = this.eventsResource.isLoading;
  protected readonly selected = signal<DemoEvent | undefined>(undefined);

  // Example 2: custom templates.
  protected readonly templateMonth = signal(this.clock());
  protected readonly templateItems = templateEvents(this.today);

  // Example 3: edge data.
  protected readonly edgeMonth = signal(this.clock());
  protected readonly edgeItems = edgeEvents(this.today);

  constructor() {
    calendarDictionary.set(DICTIONARIES[this.language()]);
  }

  protected setLanguage(language: Language): void {
    this.language.set(language);
    calendarDictionary.set(DICTIONARIES[language]);
  }

  protected toggleDir(): void {
    this.dir.update((current) => (current === 'ltr' ? 'rtl' : 'ltr'));
  }
}
