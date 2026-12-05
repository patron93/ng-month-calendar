# ng-month-calendar

Headless, customizable month-view event calendar for Angular 22. A TypeScript engine builds the grid, lays out events and computes the visible range; the `<pt-month-calendar>` component renders it. Every visual value is a `--pt-month-calendar-*` CSS custom property, and every visual part can be replaced with an `ng-template`.

Spec: [docs/features/001-month-calendar.md](docs/features/001-month-calendar.md). Full API and theming tables: [projects/month-calendar/README.md](projects/month-calendar/README.md). Breaking changes from 0.0.1: [projects/month-calendar/CHANGELOG.md](projects/month-calendar/CHANGELOG.md).

## Features

- Month view with fixed (6 rows) or automatic row count (`WeeksMode.Fixed` / `WeeksMode.Auto`), and a configurable first day of week (`DayOfWeek`).
- Multi-day events as bars (`MultiDayMode.Span`) or as a copy per day (`MultiDayMode.Repeat`).
- Overflow handling: `OverflowMode.More` with a "+N more" link, `OverflowMode.Scroll`, or `OverflowMode.Expand`.
- `rangeChange` with the visible dates, for loading only the events you need.
- Time zones (IANA names, DST-safe day math) and all-day events.
- Replaceable parts: toolbar, weekday header, day cell, day number, event, "+N more", loading.
- Keyboard navigation and ARIA grid roles; SSR-safe.
- Built-in dictionaries for `en`, `ru` and `pl`, with a global provider and a per-instance override.
- Zoneless-compatible, signal inputs, `OnPush`. Peer dependencies: `@angular/core` and `@angular/common` only.

## Quick start

```bash
npm i ng-month-calendar
```

```ts
import { Component, signal } from '@angular/core';
import { CalendarEvent, MonthCalendarComponent } from 'ng-month-calendar';

@Component({
  imports: [MonthCalendarComponent],
  template: `<pt-month-calendar [events]="events" [(viewDate)]="month" timeZone="Europe/Warsaw" />`,
})
export class ScheduleComponent {
  readonly month = signal(new Date());
  readonly events: CalendarEvent[] = [
    { id: 1, title: 'Standup', start: '2026-12-10T09:30:00', end: '2026-12-10T10:00:00' },
    { id: 2, title: 'Release', start: '2026-12-11' },
  ];
}
```

Date-only strings (`'2026-12-11'`) are all-day events; `end` is inclusive for them.

## Template override

Each part is an `ng-template` directive; the library keeps the part's wrapper and replaces its content.

```html
<pt-month-calendar [events]="events" [multiDayMode]="MultiDayMode.Repeat" [overflow]="OverflowMode.Expand">
  <ng-template ptEvent [ptEventOf]="events" let-event let-position="position">
    <span class="chip" [class.cut]="position !== EventPosition.Single">{{ event.title }}</span>
  </ng-template>
  <ng-template ptMore let-count="count">+{{ count }} more</ng-template>
</pt-month-calendar>
```

## Theming

Override `--pt-month-calendar-*` tokens on any ancestor. The library ships no named themes.

```css
.brand-calendar {
  --pt-month-calendar-border-color: #d6d3d1;
  --pt-month-calendar-today-bg: #fef3c7;
  --pt-month-calendar-event-radius: 2px;
}
```

The full token list is in the [library README](projects/month-calendar/README.md#theming).

## i18n

```ts
import { provideCalendarI18n, CALENDAR_I18N_RU } from 'ng-month-calendar';

// app.config.ts
providers: [provideCalendarI18n(CALENDAR_I18N_RU)];
```

Pass a signal instead of a plain object to switch language at runtime. The `i18n` input overrides single keys per instance. Set `[locale]` as well to localize month and weekday names.

## Development

| Task | Command |
| --- | --- |
| Full gate (before every commit) | `npm run validate` |
| Docs/policy consistency | `npm run policy:lint` |
| Lint | `npm run lint` |
| Demo tests / build | `npx ng test demo --watch=false` / `npx ng build demo` |
| Demo dev server | `npx ng serve demo` (http://localhost:4200) |
| Library tests / build | `npx ng test month-calendar --watch=false` / `npx ng build month-calendar` |

The demo's first example is a "Calendar widget" (a Figma-style card built on the library with custom toolbar, weekday and day templates, an events panel, and a native-Popover day details popup).

The demo (`projects/demo`) imports only the public API from `ng-month-calendar`, which the root `tsconfig.json` maps to `projects/month-calendar/src/public-api.ts`.
