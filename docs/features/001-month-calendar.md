# 001 — Month calendar engine

> A reusable, dependency-free Angular 22 month-view event calendar: a headless TypeScript engine plus a component whose every visual part can be replaced with a custom template and whose every style value is a CSS custom property.

Status: agreed

## Problem / motivation

Apps keep needing a month view of events (schedules, bookings, vacations, deadlines), and existing calendar packages are either date pickers, too opinionated in markup and styling, or carry heavy dependencies. We want one calendar "engine" that can be dropped into any Angular app and made to look and behave like that app, without forking.

## How it fits the app

- Greenfield: a new Angular 22 workspace with one publishable library (built with ng-packagr) and one demo application that shows the customization options.
- Two layers inside the library:
  1. **Engine** — pure TypeScript, no Angular imports: builds the month grid, lays out events, computes the visible range, handles navigation math and time-zone conversion. Usable on its own (headless).
  2. **Component** — a standalone Angular component on top of the engine: signal inputs, `OnPush`, zoneless-compatible, SSR-safe (no direct `window`/`document` access outside browser-only hooks).
- Runtime dependencies: `@angular/core` and `@angular/common` only (peer dependencies).

## In scope

### Engine
- Month grid generation for a given `viewDate`, `locale`, `firstDayOfWeek`, `timeZone`, and `weeks` mode.
- Event normalization: parse `start`/`end`, resolve all-day vs timed, convert timed events to the configured time zone, split into per-week segments.
- Multi-day layout in two modes:
  - `span` — one bar per week segment, lanes assigned so bars never overlap; segments carry `continuesBefore` / `continuesAfter` flags.
  - `repeat` — a copy of the event in every day it covers, each copy marked with its position (`start` | `middle` | `end` | `single`).
- Overflow computation per day for `maxVisible` (visible items + hidden count).
- Event ordering inside a day/week (see Domain & data).
- Visible range (`start`/`end` of the rendered grid, including adjacent-month days).
- Navigation helpers: previous/next month, today.

### Component
- Month view only.
- Replaceable parts via `ng-template` directives, each with a typed context (`ngTemplateContextGuard`):
  - toolbar/header (title, prev/next/today),
  - weekday header cell,
  - whole day cell,
  - day number,
  - event (receives the segment/copy and its layout flags),
  - "+N more" link,
  - loading state.
  Every part has a default template; consumers override any subset.
- Inputs:
  - `events: CalendarEvent<T>[]`
  - `viewDate` — two-way via `model()`
  - `locale` (default: `LOCALE_ID`)
  - `firstDayOfWeek` (default: derived from locale via `Intl.Locale` week info, fallback Monday)
  - `timeZone` (IANA name; default: browser time zone)
  - `weeks: 'fixed' | 'auto'` (always 6 rows vs. as many as the month needs; default `fixed`)
  - `multiDayMode: 'span' | 'repeat'` (default `span`)
  - `overflow: 'more' | 'scroll' | 'expand'` (default `more`)
  - `maxVisible: number` (used by `overflow: 'more'`; default 3)
  - `loading: boolean`
  - `dayClass: (day) => string | string[] | null`
  - `eventClass: (event) => string | string[] | null`
  - `i18n: Partial<CalendarI18n>` (local override)
- Outputs: `dayClick`, `eventClick`, `moreClick` (day + hidden events), `rangeChange` (`{ start, end }` of the visible grid; emitted on init and whenever the range changes), `viewDateChange` (from the model).
- Public methods: `prev()`, `next()`, `today()`.
- RTL: layout follows `dir`.
- Accessibility: `role="grid"` / `row` / `gridcell` / `columnheader`; roving tabindex; keys Arrow (±1 day / ±1 week), Home/End (start/end of week), PageUp/PageDown (previous/next month, focus keeps day-of-month clamped), Enter/Space (activates `dayClick`, or `eventClick` when an event has focus); events are focusable; `aria-label`s come from the i18n dictionary; today marked with `aria-current="date"`.

### Styling
- Every visual value (colors, spacing, radii, borders, fonts, sizes, row/lane heights, z-indices) is a `--cal-*` CSS custom property with a default value. Themes are applied from outside by overriding tokens; the library ships no named themes.
- Stable BEM class names and data attributes for state: `data-today`, `data-weekend`, `data-outside` (adjacent month), `data-focused`, `data-all-day`, `data-continues-before`, `data-continues-after`.
- `dayClass` / `eventClass` hooks add consumer classes.
- Per-event `color` / `textColor` set `--cal-event-bg` / `--cal-event-fg` on that event element only.

### i18n
- Typed `CalendarI18n` dictionary; every value is a string or a function of parameters (for plurals and interpolation), e.g. `more: (n) => string`, `today`, `previousMonth`, `nextMonth`, `gridLabel`, `dayLabel(date, eventCount)`, `eventLabel(event)`, `loading`.
- Built-in dictionaries: `en`, `ru`.
- Global: `provideCalendarI18n(dict)`; local: the `i18n` input (partial, merged over global). Changing the input/provider signal switches language at runtime.
- Month and weekday names come from `Intl.DateTimeFormat` for `locale`; dictionary keys may override them.

### Tests
- Vitest unit tests for the engine and for the component (templates, outputs, keyboard). No E2E suite.

## Out of scope

- Week, day, agenda/list, or year views.
- Drag-and-drop moving and resizing of events.
- Range selection by dragging across days.
- Recurring events — the consumer passes already-expanded occurrences.
- Built-in themes (dark mode etc.) and an "unstyled" switch.
- A built-in data loader; the consumer loads data on `rangeChange`.
- Creating or editing events inside the calendar.
- Pluggable date adapters (date-fns, Luxon, Temporal).

## User stories

- As an app developer, I want to drop `<…-month-calendar>` in with only an `events` array so that I get a working month view in minutes.
- As an app developer, I want to replace the event and day-cell markup with my own templates so that the calendar matches my design system.
- As an app developer, I want to restyle everything by setting CSS tokens so that theming needs no `::ng-deep` or forks.
- As an app developer, I want `rangeChange` to tell me which dates are visible so that I can fetch only those events.
- As an app developer, I want to pass my own translations so that the calendar speaks my app's language.
- As an end user using a keyboard or a screen reader, I want to move between days and hear each day's date and event count.

## Domain & data

```ts
interface CalendarEvent<T = unknown> {
  id: string | number;
  title: string;
  start: Date | string;   // ISO string or Date; date-only 'YYYY-MM-DD' allowed for all-day
  end?: Date | string;    // omitted → same as start
  allDay?: boolean;       // date-only strings imply allDay
  color?: string;
  textColor?: string;
  cssClass?: string | string[];
  data?: T;               // consumer payload, passed to templates untouched
}
```

Rules:
- **All-day events** are calendar dates without time; the time zone never shifts them. `end` is **inclusive** (`start: '2026-12-03', end: '2026-12-07'` covers 5 days).
- **Timed events** are instants; they are converted to `timeZone` before being placed on days. `end` is exclusive at the instant level; an event ending exactly at 00:00 does not appear on that day.
- A timed event crossing midnight (in `timeZone`) covers more than one day and is treated as **multi-day**.
- An event with `end < start` is invalid: it is skipped and reported once via `console.warn` in dev mode.
- **Ordering** within a week/day: multi-day and all-day first (longer first, then earlier start), then timed by start time, then by `title`, then by `id` (stable).
- **Default rendering:** all-day and multi-day events render as bars; single-day timed events render as dot + start time (formatted by `locale`) + title.
- **Visible range** for `rangeChange`: first and last dates of the rendered grid (including adjacent-month days), as all-day dates plus the corresponding instants in `timeZone`.
- DST transitions must not shift day boundaries (day math is done on calendar dates, not by adding 24 h).

## Acceptance criteria

1. Given `viewDate` in December 2026 and `firstDayOfWeek` Monday, when the grid is built with `weeks: 'fixed'`, then it has 6 rows × 7 columns starting Mon 2026-11-30; with `weeks: 'auto'` it has 5 rows.
2. Given locale `en-US` and no `firstDayOfWeek`, when the grid is built, then the week starts on Sunday; for `ru` it starts on Monday.
3. Given an all-day event 2026-12-03..2026-12-09 and `multiDayMode: 'span'`, when laid out with Monday as the first day, then it produces two segments (Thu–Sun with `continuesAfter`, Mon–Wed with `continuesBefore`).
4. Given the same event and `multiDayMode: 'repeat'`, then it appears in 7 day cells with positions `start`, 5× `middle`, `end`.
5. Given two overlapping multi-day events in one week, when laid out in `span` mode, then they occupy different lanes and no lane holds two overlapping segments.
6. Given 5 events on one day, `overflow: 'more'`, and `maxVisible: 3`, then 3 are rendered (in the ordering rule's order) and "+2 more" (from the dictionary) is shown; clicking it emits `moreClick` with the day and the 2 hidden events.
7. Given `overflow: 'scroll'` or `'expand'`, then all events of the day are rendered and no "+N" link appears.
8. Given a timed event 2026-12-10T22:00Z–23:30Z and `timeZone: 'Europe/Moscow'`, then it is placed on 2026-12-11 and spans two days; with `timeZone: 'UTC'` it is single-day on 2026-12-10.
9. Given an all-day event on 2026-12-10, when `timeZone` changes, then it stays on 2026-12-10.
10. Given a custom event template, when the calendar renders, then the template receives the typed context (event, segment/copy flags, day) and the default event markup is not rendered; the same holds for every replaceable part.
11. When the user navigates to the next month (button, `next()`, or PageDown), then `viewDate` updates via the model and `rangeChange` emits the new visible range exactly once.
12. Given focus on a day cell, when Arrow/Home/End/PageUp/PageDown/Enter are pressed, then focus moves or `dayClick` fires as specified, with exactly one cell in the tab order.
13. Given an `i18n` input that overrides `today` and `more`, then those labels change while other keys keep the provider/default values; switching the input at runtime re-renders the labels.
14. Given an event with `color`, then its element sets `--cal-event-bg` to that value inline and no other element is affected; `dayClass`/`eventClass` results appear as classes.
15. Given the component rendered with default styles, then every color, spacing, and size value in the library stylesheet comes from a `--cal-*` custom property.
16. Given an event with `end < start`, then it is not rendered and a dev-mode warning is logged.
17. Given server-side rendering, when the component renders, then it produces the grid without accessing browser-only globals.

## Usage examples

### Example 1: basic use with lazy loading

```html
<cal-month-calendar
  [(viewDate)]="month"
  [events]="events()"
  [loading]="eventsResource.isLoading()"
  timeZone="Europe/Moscow"
  (rangeChange)="range.set($event)"
  (eventClick)="open($event.event)" />
```

The app holds `range` in a signal and feeds it to an `httpResource`; `events()` is the resource value. Moving to January emits `{ start: 2026-12-28, end: 2027-02-07 }` and the app fetches that window.

### Example 2: custom templates and tokens

```html
<cal-month-calendar [events]="events" multiDayMode="repeat" overflow="expand">
  <ng-template calEvent let-event let-position="position">
    <my-chip [tone]="event.data.kind" [class.cut]="position !== 'single'">{{ event.title }}</my-chip>
  </ng-template>
  <ng-template calMore let-count="count">… {{ count }}</ng-template>
</cal-month-calendar>
```

```css
.brand-calendar {
  --cal-border-color: var(--app-line);
  --cal-today-bg: var(--app-accent-50);
  --cal-event-radius: 2px;
}
```

### Example 3: invalid and edge data

An event `{ start: '2026-12-10', end: '2026-12-08' }` is skipped with a dev warning; the rest render. An event ending at exactly `2026-12-11T00:00` (in `timeZone`) is shown only on 2026-12-10.

## Zones (delivery plan)

(To be filled by `agentic-planning`. Likely split: workspace + engine grid; engine event layout; component + templates; a11y/keyboard; styling tokens + i18n; demo app.)

## Dependencies

- Angular 22 (`@angular/core`, `@angular/common`) as peer dependencies.
- Browser/Node `Intl` (`DateTimeFormat` with `timeZone`, `Locale` week info with a fallback).
- Dev only: ng-packagr, Vitest.

## Open questions

- npm package name and component/directive selector prefix (placeholder: `cal-`).
- Minimum browser support matrix (affects the `Intl.Locale` week-info fallback).
