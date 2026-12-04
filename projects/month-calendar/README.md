# ng-month-calendar

Headless, customizable month-view event calendar for Angular 22. Library project `month-calendar`; package `ng-month-calendar`.

## API

Import `MonthCalendarComponent` (selector `cal-month-calendar`) and the template directives from the public API.

```html
<cal-month-calendar [(viewDate)]="month" [events]="events" timeZone="Europe/Warsaw" (rangeChange)="range.set($event)" />
```

### Inputs

| Input | Type | Default |
| --- | --- | --- |
| `events` | `readonly CalendarEvent<T>[]` | `[]` |
| `viewDate` | `Date` (two-way via `model()`) | today |
| `locale` | `string` | `LOCALE_ID` |
| `firstDayOfWeek` | `0`–`6` (0 = Sunday) | from locale |
| `timeZone` | IANA name | browser zone |
| `weeks` | `'fixed' \| 'auto'` | `'fixed'` (6 rows) |
| `multiDayMode` | `'span' \| 'repeat'` | `'span'` |
| `overflow` | `'more' \| 'scroll' \| 'expand'` | `'more'` |
| `maxVisible` | `number` | `3` |
| `loading` | `boolean` | `false` |
| `dayClass` | `(day: CalendarDay) => string \| string[] \| null` | — |
| `eventClass` | `(event: CalendarEvent<T>) => string \| string[] \| null` | — |
| `i18n` | `Partial<CalendarI18n>` (merged over the provider) | — |

### Outputs

- `dayClick`: `{ day, events }`
- `eventClick`: `{ event, day, placement }`
- `moreClick`: `{ day, hidden }`
- `rangeChange`: `VisibleRange` (`start`, `end` inclusive as `YYYY-MM-DD`; `startInstant`, `endInstantExclusive`). Emitted on init and on each real change.

### Methods

- `prev()`, `next()`, `today()`: update `viewDate`.

### Template directives

Each goes on an `ng-template`; the library keeps the part's wrapper element and only replaces its content. Generic directives accept `[calXOf]="events"` to infer `T`.

| Directive | `let-` context |
| --- | --- |
| `calToolbar` | `$implicit: { title, viewDate, range }`, `prev`, `next`, `today`, `i18n` |
| `calWeekdayHeader` | `$implicit: { dayOfWeek, narrow, short, long }`, `index` |
| `calDay` (`calDayOf`) | `$implicit: CalendarDay`, `layout: DayLayout`, `focused` |
| `calDayNumber` | `$implicit: CalendarDay`, `label` |
| `calEvent` (`calEventOf`) | `$implicit: CalendarEvent<T>`, `placement`, `position`, `continuesBefore`, `continuesAfter`, `allDay`, `multiDay`, `day`, `timeLabel` |
| `calMore` (`calMoreOf`) | `$implicit: count`, `count`, `day`, `hidden` |
| `calLoading` | `i18n` |

`calDay` replaces the whole cell, so the day number, events and "+N more" inside it are not rendered.

### Theming

Every visual value is a `--cal-*` custom property. Set a token on the component or on any ancestor; the library's own defaults apply where nothing is set. The library ships no named themes.

| Token | Default | Styles |
| --- | --- | --- |
| `--cal-bg` | `#ffffff` | component background |
| `--cal-fg` | `#18181b` | default text color |
| `--cal-muted-fg` | `#71717a` | weekday header text |
| `--cal-border-color` | `#e4e4e7` | day cell borders |
| `--cal-today-bg` | `#eff6ff` | today's cell background |
| `--cal-today-fg` | `#1e3a8a` | today's cell text |
| `--cal-today-number-bg` | `#2563eb` | today's day-number badge background |
| `--cal-today-number-fg` | `#ffffff` | today's day-number badge text |
| `--cal-weekend-bg` | `#fafafa` | weekend cell background |
| `--cal-focus-ring-color` | `#2563eb` | focus outline of cells, events and buttons |
| `--cal-event-bg` | `#3b82f6` | event background (per-event `color` overrides it inline) |
| `--cal-event-fg` | `#ffffff` | event text (per-event `textColor` overrides it inline) |
| `--cal-event-hover-bg` | `rgb(0 0 0 / 0.08)` | translucent overlay on a hovered event |
| `--cal-more-fg` | `#1d4ed8` | "+N more" link text |
| `--cal-loading-bg` | `rgb(255 255 255 / 0.7)` | loading overlay |
| `--cal-button-bg` | `#ffffff` | toolbar button background |
| `--cal-button-fg` | `#18181b` | toolbar button text |
| `--cal-button-border-color` | `#d4d4d8` | toolbar button border |
| `--cal-button-hover-bg` | `#f4f4f5` | toolbar button hover background |
| `--cal-font-family` | `inherit` | font family (inherits the host app font by default) |
| `--cal-font-size` | `0.875rem` | base font size |
| `--cal-weekday-font-size` | `0.875rem` | weekday header size |
| `--cal-title-font-size` | `0.875rem` | toolbar title size |
| `--cal-title-weight` | `600` | toolbar title weight |
| `--cal-event-font-size` | `0.875rem` | event text size |
| `--cal-line-height` | `1.25` | line height |
| `--cal-gap` | `0.5rem` | gap between toolbar items |
| `--cal-padding` | `0.25rem` | toolbar, weekday and day cell padding |
| `--cal-event-padding` | `0.25rem` | event horizontal padding |
| `--cal-button-padding` | `0.25rem 0.5rem` | toolbar button padding |
| `--cal-border-width` | `1px` | day cell and button borders |
| `--cal-radius` | `0.25rem` | buttons, day-number badge, event dot |
| `--cal-event-radius` | `0.25rem` | event corners |
| `--cal-focus-ring-width` | `2px` | focus outline width |
| `--cal-focus-ring-offset` | `-0.125rem` | focus outline offset |
| `--cal-cell-min-height` | `6rem` | minimum day cell height |
| `--cal-lane-height` | `1.25rem` | event row height |
| `--cal-lane-gap` | `0.125rem` | gap between lanes and cell content |
| `--cal-dot-size` | `0.375rem` | dot of a timed event |
| `--cal-day-number-size` | `1.5rem` | day-number badge size |
| `--cal-scroll-max-height` | `10rem` | maximum height of a week row with `overflow: 'scroll'` |
| `--cal-event-z-index` | `1` | stacking of event bars |
| `--cal-loading-z-index` | `2` | stacking of the loading overlay |
| `--cal-transition-duration` | `150ms` | toolbar button transitions |
| `--cal-outside-opacity` | `0.4` | days outside the shown month |

Override tokens on a wrapper class:

```css
.brand-calendar {
  --cal-border-color: #d6d3d1;
  --cal-today-bg: #fef3c7;
  --cal-event-radius: 2px;
}
```

```html
<section class="brand-calendar">
  <cal-month-calendar [events]="events" />
</section>
```

Dark theme with tokens only, on the consumer side:

```css
@media (prefers-color-scheme: dark) {
  .brand-calendar {
    --cal-bg: #18181b;
    --cal-fg: #e4e4e7;
    --cal-muted-fg: #a1a1aa;
    --cal-border-color: #3f3f46;
    --cal-weekend-bg: #1f1f23;
    --cal-today-bg: #1e3a8a;
    --cal-today-fg: #dbeafe;
    --cal-button-bg: #27272a;
    --cal-button-fg: #e4e4e7;
    --cal-button-border-color: #3f3f46;
    --cal-button-hover-bg: #3f3f46;
    --cal-more-fg: #93c5fd;
    --cal-focus-ring-color: #93c5fd;
    --cal-loading-bg: rgb(24 24 27 / 0.7);
  }
}
```

Per-event `color` and `textColor` set `--cal-event-bg` and `--cal-event-fg` inline on that event element only. They override the tokens for that event alone.

### i18n

Built-in dictionaries: `CALENDAR_I18N_EN`, `CALENDAR_I18N_RU`, `CALENDAR_I18N_PL`. Set a global dictionary with `provideCalendarI18n(dict | signal)`; the `i18n` input overrides it key by key.

### Clock

`CALENDAR_CLOCK` (`() => Date`) supplies "now" for today; override it in tests.
