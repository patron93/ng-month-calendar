# 001 — Month calendar engine

> A reusable, dependency-free Angular 22 month-view event calendar: a headless TypeScript engine plus a component whose every visual part can be replaced with a custom template and whose every style value is a CSS custom property.

Status: shipped

Revision: 0.1.0 — pt prefix, enums, is/has/can booleans (breaking)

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
  - `MultiDayMode.Span` — one bar per week segment, lanes assigned so bars never overlap; segments carry `isContinuedBefore` / `isContinuedAfter` flags.
  - `MultiDayMode.Repeat` — a copy of the event in every day it covers, each copy marked with its position (`EventPosition.Start` | `Middle` | `End` | `Single`).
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
  - `firstDayOfWeek` (default: derived from locale via `Intl.Locale` week info; where unsupported, a built-in CLDR table of Sunday-/Saturday-first regions; otherwise Monday)
  - `timeZone` (IANA name; default: browser time zone)
  - `weeks: WeeksMode` (`WeeksMode.Fixed`: always 6 rows; `WeeksMode.Auto`: as many as the month needs; default `WeeksMode.Fixed`)
  - `multiDayMode: MultiDayMode` (`MultiDayMode.Span` | `MultiDayMode.Repeat`; default `MultiDayMode.Span`)
  - `overflow: OverflowMode` (`OverflowMode.More` | `OverflowMode.Scroll` | `OverflowMode.Expand`; default `OverflowMode.More`)
  - `maxVisible: number` (used by `OverflowMode.More`; default 3)
  - `isLoading: boolean`
  - `dayClass: (day) => string | string[] | null`
  - `eventClass: (event) => string | string[] | null`
  - `i18n: Partial<CalendarI18n>` (local override)
- Outputs: `dayClick`, `eventClick`, `moreClick` (day + hidden events), `rangeChange` (`{ start, end }` of the visible grid; emitted on init and whenever the range changes), `viewDateChange` (from the model).
- Public methods: `prev()`, `next()`, `today()`.
- RTL: layout follows `dir`.
- Accessibility: `role="grid"` / `row` / `gridcell` / `columnheader`; roving tabindex; keys Arrow (±1 day / ±1 week), Home/End (start/end of week), PageUp/PageDown (previous/next month, focus keeps day-of-month clamped), Enter/Space (activates `dayClick`, or `eventClick` when an event has focus); events are focusable; `aria-label`s come from the i18n dictionary; today marked with `aria-current="date"`.

### Styling
- Every visual value (colors, spacing, radii, borders, fonts, sizes, row/lane heights, z-indices) is a `--pt-month-calendar-*` CSS custom property with a default value. Themes are applied from outside by overriding tokens; the library ships no named themes.
- Stable BEM class names (`pt-month-calendar`, `pt-month-calendar__x`, single-underscore modifiers such as `pt-month-calendar_overflow-more`) and data attributes for state: `data-today`, `data-weekend`, `data-outside` (adjacent month), `data-focused`, `data-all-day`, `data-continues-before`, `data-continues-after`.
- `dayClass` / `eventClass` hooks add consumer classes.
- Per-event `color` / `textColor` set `--pt-month-calendar-event-bg` / `--pt-month-calendar-event-fg` on that event element only.

### i18n
- Typed `CalendarI18n` dictionary; every value is a string or a function of parameters (for plurals and interpolation), e.g. `more: (n) => string`, `today`, `previousMonth`, `nextMonth`, `gridLabel`, `dayLabel(date, eventCount)`, `eventLabel({ title, timeLabel, isAllDay })`, `loading`.
- Built-in dictionaries: `en`, `ru`, `pl`.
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
  isAllDay?: boolean;       // date-only strings imply isAllDay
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

1. Given `viewDate` in December 2026 and `firstDayOfWeek` Monday, when the grid is built with `weeks: WeeksMode.Fixed`, then it has 6 rows × 7 columns starting Mon 2026-11-30; with `weeks: WeeksMode.Auto` it has 5 rows.
2. Given locale `en-US` and no `firstDayOfWeek`, when the grid is built, then the week starts on Sunday; for `ru` it starts on Monday.
3. Given an all-day event 2026-12-03..2026-12-09 and `multiDayMode: MultiDayMode.Span`, when laid out with Monday as the first day, then it produces two segments (Thu–Sun with `isContinuedAfter`, Mon–Wed with `isContinuedBefore`).
4. Given the same event and `multiDayMode: MultiDayMode.Repeat`, then it appears in 7 day cells with positions `start`, 5× `middle`, `end`.
5. Given two overlapping multi-day events in one week, when laid out in `MultiDayMode.Span` mode, then they occupy different lanes and no lane holds two overlapping segments.
6. Given 5 events on one day, `overflow: OverflowMode.More`, and `maxVisible: 3`, then 3 are rendered (in the ordering rule's order) and "+2 more" (from the dictionary) is shown; clicking it emits `moreClick` with the day and the 2 hidden events.
7. Given `overflow: OverflowMode.Scroll` or `OverflowMode.Expand`, then all events of the day are rendered and no "+N" link appears.
8. Given a timed event 2026-12-10T22:30Z–23:30Z and `timeZone: 'Europe/Warsaw'`, then it covers 2026-12-10 and 2026-12-11 (23:30–00:30 local) and is multi-day; with `timeZone: 'UTC'` it is single-day on 2026-12-10.
9. Given an all-day event on 2026-12-10, when `timeZone` changes, then it stays on 2026-12-10.
10. Given a custom event template, when the calendar renders, then the template receives the typed context (event, segment/copy flags, day) and the default event markup is not rendered; the same holds for every replaceable part.
11. When the user navigates to the next month (button, `next()`, or PageDown), then `viewDate` updates via the model and `rangeChange` emits the new visible range exactly once.
12. Given focus on a day cell, when Arrow/Home/End/PageUp/PageDown/Enter are pressed, then focus moves or `dayClick` fires as specified, with exactly one cell in the tab order.
13. Given an `i18n` input that overrides `today` and `more`, then those labels change while other keys keep the provider/default values; switching the input at runtime re-renders the labels.
14. Given an event with `color`, then its element sets `--pt-month-calendar-event-bg` to that value inline and no other element is affected; `dayClass`/`eventClass` results appear as classes.
15. Given the component rendered with default styles, then every color, spacing, and size value in the library stylesheet comes from a `--pt-month-calendar-*` custom property.
16. Given an event with `end < start`, then it is not rendered and a dev-mode warning is logged.
17. Given server-side rendering, when the component renders, then it produces the grid without accessing browser-only globals.

## Usage examples

### Example 1: basic use with lazy loading

```html
<pt-month-calendar
  [(viewDate)]="month"
  [events]="events()"
  [isLoading]="eventsResource.isLoading()"
  timeZone="Europe/Warsaw"
  (rangeChange)="range.set($event)"
  (eventClick)="open($event.event)" />
```

The app holds `range` in a signal and feeds it to an `httpResource`; `events()` is the resource value. Moving to January emits `{ start: 2026-12-28, end: 2027-02-07 }` and the app fetches that window.

### Example 2: custom templates and tokens

```html
<pt-month-calendar [events]="events" [multiDayMode]="MultiDayMode.Repeat" [overflow]="OverflowMode.Expand">
  <ng-template ptEvent let-event let-position="position">
    <my-chip [tone]="event.data.kind" [class.cut]="position !== EventPosition.Single">{{ event.title }}</my-chip>
  </ng-template>
  <ng-template ptMore let-count="count">… {{ count }}</ng-template>
</pt-month-calendar>
```

```css
.brand-calendar {
  --pt-month-calendar-border-color: var(--app-line);
  --pt-month-calendar-today-bg: var(--app-accent-50);
  --pt-month-calendar-event-radius: 2px;
}
```

### Example 3: invalid and edge data

An event `{ start: '2026-12-10', end: '2026-12-08' }` is skipped with a dev warning; the rest render. An event ending at exactly `2026-12-11T00:00` (in `timeZone`) is shown only on 2026-12-10.

## Decisions

Agreed during planning (2026-12-04). Later zones follow these.

- **Naming:** npm package `ng-month-calendar`, library project `month-calendar`, prefix `pt` (`<pt-month-calendar>`, `ptEvent`, `--pt-month-calendar-*`).
- **Browsers:** last 2 versions of Chrome, Edge, Firefox, Safari. First day of week: `Intl.Locale#getWeekInfo()` → `weekInfo` → built-in CLDR region table (Sunday-/Saturday-first regions) → Monday. Weekend fallback `[6, 0]`.
- **Types:** `DateKey = 'YYYY-MM-DD'`; `DayOfWeek = 0..6`, 0 = Sunday (Intl's 7 maps to 0). Day math uses `Date.UTC` epoch days, never `+24h`.
- **Enums** (string values unchanged): `MultiDayMode` (`Span`, `Repeat`), `OverflowMode` (`More`, `Scroll`, `Expand`), `WeeksMode` (`Fixed`, `Auto`), `EventPosition` (`Single`, `Start`, `Middle`, `End`), `InvalidReason` (`UnparseableDate`, `EndBeforeStart`); numeric `DayOfWeek` (`Sunday = 0` … `Saturday = 6`); `KeyboardKey` (exported publicly). Templates expose them as `protected readonly OverflowMode = OverflowMode;`.
- **Booleans:** `is` / `has` / `can` prefixes everywhere, public model included: `isAllDay`, `isMultiDay`, `isContinuedBefore`, `isContinuedAfter`, `isRtl`, `canUseIntlWeekInfo`, `isFocused`; input `isLoading`; i18n `eventLabel({ title, timeLabel, isAllDay })`.
- **viewDate / navigation:** `viewDate: Date` is interpreted in `timeZone`; navigation returns `startOfDayInstant(addMonthsClamped(date, ±1), tz)` (2027-01-31 → next → 2027-02-28).
- **Time-zone conversion:** cached `Intl.DateTimeFormat('en-US', { timeZone, hourCycle: 'h23' }).formatToParts`; `startOfDayInstant` / `wallTimeToInstant` use a two-pass offset algorithm; a non-existent local midnight moves forward to the first existing instant (America/Santiago 2026-09-06 → 2026-09-06T04:00Z).
- **Normalization:**
  - Date-only `start` ⇒ all-day; all-day `end` inclusive.
  - All-day given as a `Date` takes its date in `timeZone`; given as an ISO datetime string takes its first 10 characters.
  - Timed string without offset/`Z` is wall time in `timeZone`.
  - Timed: `endDate = date(end − 1 ms)` when `end > start`, else `endDate = startDate`.
  - Invalid (end < start, unparseable date): skipped; engine calls `onInvalid({ event, reason: InvalidReason.EndBeforeStart | InvalidReason.UnparseableDate })`. The component warns only under `isDevMode()`, once per event object (WeakSet). The engine has no Angular imports.
- **Ordering comparator:** group (all-day or multi-day = 0, other = 1) → group 0 by duration in days desc, then start asc; group 1 by start asc → `title` (code-unit) → `id` (numeric if both numbers, else string) → input index.
- **Lanes:** `MultiDayMode.Span` — per week, every item covering the week (single-day included) becomes a segment; segments sorted by the comparator; greedy first-fit into the lowest lane free in all its columns. `MultiDayMode.Repeat` — lane = index in that day's sorted list. `position` (`EventPosition`) is set in both modes.
- **Overflow:** `OverflowMode.More` — visible iff `lane < max(0, floor(maxVisible))`, `hiddenCount` = items of the day above the cutoff. `OverflowMode.Scroll` — every item visible; each **week row** scrolls vertically (bars span cells, so per-cell scroll is impossible), max height from a token. `OverflowMode.Expand` — every item visible, row grows.
- **Rendering:** each day cell renders `laneCount` slots; in span mode a slot is the bar starting in that column or an `aria-hidden` spacer. Bar width `calc(var(--_pt-month-calendar-span) * 100% + (var(--_pt-month-calendar-span) - 1) * <border token>)`, logical properties only (RTL-safe).
- **Grid:** offset `(dow(first) − firstDayOfWeek + 7) % 7`; `weeks: 'auto'` = `ceil((offset + daysInMonth) / 7)` rows; `fixed` = 6.
- **rangeChange payload:** `VisibleRange { start: DateKey; end: DateKey /* inclusive */; startInstant: Date; endInstantExclusive: Date }`; emitted from an effect keyed on `start|end|startInstant` (init + real changes only).
- **Outputs:** `dayClick { day, events }`, `eventClick { event, day, placement }`, `moreClick { day, hidden }`.
- **Template directives** (`PtXDirective` on `ng-template[ptX]`, each with `ngTemplateContextGuard` and a `PtXContext` type; optional `[ptXOf]="events"` infers `T`). The library keeps each part's wrapper element (role, tabindex, classes, data attributes, inline vars); a template replaces only the inner content.
  - `ptToolbar { $implicit: { title, viewDate, range }, prev, next, today, i18n }`
  - `ptWeekdayHeader { $implicit: { dayOfWeek, narrow, short, long }, index }`
  - `ptDay { $implicit: CalendarDay, layout: DayLayout, isFocused }`
  - `ptDayNumber { $implicit: CalendarDay, label }`
  - `ptEvent { $implicit: CalendarEvent<T>, placement, position, isContinuedBefore, isContinuedAfter, isAllDay, isMultiDay, day, timeLabel }`
  - `ptMore { $implicit: count, count, day, hidden }`
  - `ptLoading { i18n }`
- **i18n:** `CalendarI18n { today, previousMonth, nextMonth, more(n), gridLabel(title), dayLabel(formattedDate, count), eventLabel({ title, timeLabel, isAllDay }), loading, monthNames?, weekdayNames? }`; `ru` plurals via `Intl.PluralRules`; merge `en` → provider → input; `provideCalendarI18n(dict | Signal<dict>)`.
- **Styles:** defaults only in `:host { --_pt-month-calendar-<name>: <literal> }`; every use site reads `var(--pt-month-calendar-<name>, var(--_pt-month-calendar-<name>))`, so ancestor overrides and inline per-event `--pt-month-calendar-event-bg` / `--pt-month-calendar-event-fg` win.
- **Keyboard:** arrows ±1 / ±7 days (Left/Right swap when `closest('[dir]')` is RTL); Home/End → column 0/6; PageUp/PageDown → `addMonthsClamped`, sets `viewDate`; a target outside the shown month moves `viewDate`; focus moves via `afterNextRender` to `[data-date]`; roving tabindex (only the cell with focus, and events/more inside it, have `tabindex=0`); initial focus = today if in the shown month, else the 1st (`linkedSignal`).
- **Clock:** `CALENDAR_CLOCK` token supplies `now` (fixed in tests).
- **SSR test:** `@angular/platform-server` `renderApplication`, browser globals unavailable during render.
- **Delivery:** one worktree / branch `agent/month-calendar`, one local commit per zone after a green `npm run validate`; no push, no PR, no CI (`.claude/sdd.json` `"ci": "manual"`).
- Built-in dictionaries: en, ru, pl.

### Engine module layout

`projects/month-calendar/src/lib/engine/`: `dates.helpers.ts`, `time-zone.helpers.ts`, `locale.helpers.ts`, `grid.helpers.ts` (`buildMonthGrid` → `MonthGrid { year, month, weeks[{ index, days: CalendarDay[7] }], range }`, `CalendarDay { date, year, month, day, dayOfWeek, column, isToday, isWeekend, isOutside }`), `range.helpers.ts`, `navigation.helpers.ts`, `format.helpers.ts`, `events.helpers.ts`, `order.helpers.ts`, `layout.helpers.ts` (`EventPlacement<T> { event, startCol, span, startDate, endDate, lane, isContinuedBefore, isContinuedAfter, position, isAllDay, isMultiDay, startMinutes }`), `overflow.helpers.ts` (`WeekLayout { week, laneCount, days: DayLayout { day, slots, visible, hidden, hiddenCount, events } }`), `month-view.helpers.ts` (`createMonthView(options)` → `{ grid, range, weeks, invalid }`), `keyboard.helpers.ts`. Types live in `engine.models.ts`, constants in `engine.constants.ts`; `index.ts` re-exports the public subset.

Other folders: `lib/component/month-calendar.{component,models,constants,helpers}.ts`; `lib/directives/pt-*.directive.ts` + `directives.models.ts` + `directives.helpers.ts`; `lib/clock/calendar-clock.token.ts`; `lib/i18n/calendar-i18n.{models,constants,helpers,providers}.ts`.

## Zones (delivery plan)

Sequential, all on branch `agent/month-calendar`, one commit per zone. Tier: `light` → `implementer-light`, `standard` → `implementer`. Every zone ends with a green `npm run validate`.

### Z1 — Workspace scaffold & project contract
- **z1-1 (light)** Scaffold with `npx @angular/cli@22.3.0 new` (in a scratch dir, copied in): library `month-calendar` (prefix `pt`), app `demo` (standalone, zoneless, CSS, no SSR, no routing), Vitest via `@angular/build:unit-test` + jsdom, `strictTemplates`. Add angular-eslint. README.md and docs/ unchanged; library peerDependencies only `@angular/core`, `@angular/common`; deps exactly the confirmed list.
- **z1-2 (light)** Scripts: `validate` runs in order, failing fast: `policy:lint`, `node --test scripts/`, `lint`, `ng test month-calendar --watch=false`, `ng build month-calendar`, `ng test demo --watch=false`, `ng build demo`. `validate:changed` aliases `validate`. `scripts/policy-lint.mjs` fails on an unnumbered/non-3-digit/duplicate feature spec, a spec missing from docs/README.md, a missing CLAUDE.md `Shipped now:` line, or an invalid `.claude/sdd.json` `ci`; one `node:test` per case plus a passing case. `.claude/sdd.json` = `{ "ci": "manual", "protectedBranches": ["main"] }`. No CI workflow.
- **z1-3 (light)** CLAUDE.md (Commands table incl. `git worktree add`, "Language: dialog Russian, artifacts English", "Shipped now: workspace scaffold"), `docs/architecture/01-tech-stack.md` (confirmed packages + versions), `docs/architecture/02-modules.md` (engine has no Angular imports → component depends on engine → demo uses only the public API).

### Z2 — Engine: dates, time zone, grid, range, navigation
- **z2-1 (light)** `dates`, `time-zone`, `locale`, `grid`, `range`, `navigation`, `format` + specs. Acceptance: AC 1, AC 2 (plus unknown locale → table/Monday, Firefox-style missing weekInfo → table); January 2027 range = 2026-12-28..2027-02-07, Warsaw instants 2026-12-27T23:00Z / 2027-02-07T23:00Z; DST: New York 2026-03-08 rows have 7 consecutive dates, Santiago case above, `zonedDateTime(2026-12-10T22:30Z, 'Europe/Warsaw')` = { 2026-12-10, 1410 min }; navigation clamping; `isToday`/`isWeekend`/`isOutside`; no `@angular` import under `engine/`.

### Z3 — Engine: events, ordering, layout, overflow
- **z3-1 (light)** `events`, `order`, `layout`, `overflow`, `month-view` + specs. Acceptance: AC 3, 4, 5 (plus a property-style test over 3 generated fixtures), ordering fixture, AC 6–7 engine part (incl. `maxVisible: 0`), AC 8, AC 9 (UTC, Warsaw, Los Angeles, Kiritimati), Example 3, AC 16 engine part (`onInvalid` once per reason), events outside the range produce no placements.

### Z4 — Component core, templates, i18n, SSR
- **z4-1 (light)** i18n: `CalendarI18n`, `en`, `ru`, `CALENDAR_I18N`, `provideCalendarI18n`, merge; Signal provider; `ru` plurals for 1/2/5.
- **z4-2 (light)** `CALENDAR_CLOCK`, 7 `Pt*Directive` template directives, `MonthCalendarComponent`: inputs, `viewDate` model, outputs, `prev`/`next`/`today`, default templates, BEM classes, data attributes, roles, loading, class hooks, inline event colors, token-based CSS; remove scaffold placeholder; library README API section. Acceptance (zoneless TestBed, fixed clock): AC 6, 7, 10 (one test per directive), 11, 13, 14, 16; timed single-day renders dot + time + title, all-day/multi-day render as bars.
- **z4-3 (standard)** AC 17 SSR spec via `renderApplication`: HTML has `role="grid"` and 42 `role="gridcell"`; browser globals unavailable during render (node test environment or throwing getters, restored afterwards); approach noted in a code comment.

### Z5 — Accessibility & keyboard
- **z5-1 (light)** `engine/keyboard.helpers.ts` + component wiring. Acceptance: AC 12, one test per key (incl. PageDown 2027-01-31 → 2027-02-28 with model + single `rangeChange`, RTL ArrowLeft = +1, Enter/Space → `dayClick`, Enter on event → only `eventClick`); exactly one `gridcell` with `tabindex="0"` that is `document.activeElement`; crossing the grid edge changes month; `aria-label` from `i18n.dayLabel`, `aria-current="date"` on today, toolbar labels; SSR spec still passes.

### Z6 — Styling tokens
- **z6-1 (light)** Full token set (colors, spacing, radii, borders, fonts, sizes, row/lane heights, z-indices, scroll max height) + stylesheet guard test + Theming table in the library README. Acceptance: AC 15 guard (fails on literal colors, non-`%`/`fr` dimensions, literal z-index/font-weight/line-height/opacity, `var()` outside `--pt-month-calendar-*`/`--_pt-month-calendar-*`, a `--_pt-month-calendar-x` without its `var(--pt-month-calendar-x, var(--_pt-month-calendar-x))` use; a negative fixture proves each rule); RTL guard rejects physical properties; every `--pt-month-calendar-*` token documented.

### Z7 — Demo & docs
- **z7-1 (light)** Demo app (Examples 1–3, en/ru switch via provider signal, `dir` toggle, token theme class) + demo spec, root README usage, CLAUDE.md "Shipped now: 001 month calendar", spec Status → shipped. Acceptance: demo imports only the public API; Example 1 uses core `resource()` keyed on `rangeChange` with a fake async source; demo spec renders 3 calendars and the January range after `next()`; README has quick start, template override, theming.

## Dependencies

- Runtime (peer): `@angular/core`, `@angular/common` ^22.3.0.
- Browser/Node `Intl` (`DateTimeFormat` with `timeZone`, `Locale` week info, `PluralRules`).
- Dev: `@angular/core`, `common`, `compiler`, `compiler-cli`, `platform-browser`, `platform-server` 22.3.2; `@angular/cli`, `@angular/build`, `ng-packagr` 22.3.0; `typescript` ~6.0.2; `tslib` ^2.3.0; `rxjs` ~7.8.0; `vitest` ^5.0.0; `jsdom` ^31.0.0 (requires node ≥ 24.15.0); `angular-eslint` 22.8.0; `eslint` 10.16.0; `typescript-eslint` 8.72.2 and `@eslint/js` ^10.0.1 (added by the angular-eslint schematic). No zone.js, router or forms. Source of truth: [docs/architecture/01-tech-stack.md](../architecture/01-tech-stack.md).

## Open questions

- npm publishing (registry, versioning, release flow) is outside these zones.
