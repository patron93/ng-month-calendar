# ng-month-calendar

Headless, customizable month-view event calendar for Angular 22. Library project `month-calendar`; package `ng-month-calendar`.

## API

Import `MonthCalendarComponent` (selector `pt-month-calendar`) and the template directives from the public API.

```html
<pt-month-calendar [(viewDate)]="month" [events]="events" timeZone="Europe/Warsaw" (rangeChange)="range.set($event)" />
```

### Inputs

| Input | Type | Default |
| --- | --- | --- |
| `events` | `readonly CalendarEvent<T>[]` | `[]` |
| `viewDate` | `Date` (two-way via `model()`) | today |
| `locale` | `string` | `LOCALE_ID` |
| `firstDayOfWeek` | `DayOfWeek` (`0`–`6`; `DayOfWeek.Sunday` = 0) | from locale |
| `timeZone` | IANA name | browser zone |
| `weeks` | `WeeksMode` (`Fixed` \| `Auto`) | `WeeksMode.Fixed` (6 rows) |
| `multiDayMode` | `MultiDayMode` (`Span` \| `Repeat`) | `MultiDayMode.Span` |
| `overflow` | `OverflowMode` (`More` \| `Scroll` \| `Expand`) | `OverflowMode.More` |
| `maxVisible` | `number` | `3` |
| `isLoading` | `boolean` | `false` |
| `dayClass` | `(day: CalendarDay) => string \| string[] \| null` | — |
| `eventClass` | `(event: CalendarEvent<T>) => string \| string[] \| null` | — |
| `i18n` | `Partial<CalendarI18n>` (merged over the provider) | — |

Mode inputs take the enum members, so expose the enum on the consuming component and bind it:

```ts
protected readonly OverflowMode = OverflowMode;
```

```html
<pt-month-calendar [events]="events" [overflow]="OverflowMode.Expand" [isLoading]="isLoading()" />
```

### Outputs

- `dayClick`: `{ day, events }`
- `eventClick`: `{ event, day, placement }`
- `moreClick`: `{ day, hidden }`
- `rangeChange`: `VisibleRange` (`start`, `end` inclusive as `YYYY-MM-DD`; `startInstant`, `endInstantExclusive`). Emitted on init and on each real change.

### Methods

- `prev()`, `next()`, `today()`: update `viewDate`.

### Template directives

Each goes on an `ng-template`; the library keeps the part's wrapper element and only replaces its content. Generic directives accept `[ptXOf]="events"` to infer `T`.

| Directive | `let-` context |
| --- | --- |
| `ptToolbar` | `$implicit: { title, viewDate, range }`, `prev`, `next`, `today`, `i18n` |
| `ptWeekdayHeader` | `$implicit: { dayOfWeek, narrow, short, long }`, `index` |
| `ptDay` (`ptDayOf`) | `$implicit: CalendarDay`, `layout: DayLayout`, `isFocused` |
| `ptDayNumber` | `$implicit: CalendarDay`, `label` |
| `ptEvent` (`ptEventOf`) | `$implicit: CalendarEvent<T>`, `placement`, `position`, `isContinuedBefore`, `isContinuedAfter`, `isAllDay`, `isMultiDay`, `day`, `timeLabel` |
| `ptMore` (`ptMoreOf`) | `$implicit: count`, `count`, `day`, `hidden` |
| `ptLoading` | `i18n` |

`ptDay` replaces the whole cell, so the day number, events and "+N more" inside it are not rendered.

### Theming

Every visual value is a `--pt-month-calendar-*` custom property. Set a token on the component or on any ancestor; the library's own defaults apply where nothing is set. The library ships no named themes.

| Token | Default | Styles |
| --- | --- | --- |
| `--pt-month-calendar-bg` | `#ffffff` | component background |
| `--pt-month-calendar-fg` | `#18181b` | default text color |
| `--pt-month-calendar-muted-fg` | `#71717a` | weekday header text |
| `--pt-month-calendar-border-color` | `#e4e4e7` | day cell borders |
| `--pt-month-calendar-today-bg` | `#eff6ff` | today's cell background |
| `--pt-month-calendar-today-fg` | `#1e3a8a` | today's cell text |
| `--pt-month-calendar-today-number-bg` | `#2563eb` | today's day-number badge background |
| `--pt-month-calendar-today-number-fg` | `#ffffff` | today's day-number badge text |
| `--pt-month-calendar-weekend-bg` | `#fafafa` | weekend cell background |
| `--pt-month-calendar-focus-ring-color` | `#2563eb` | focus outline of cells, events and buttons |
| `--pt-month-calendar-event-bg` | `#3b82f6` | event background (per-event `color` overrides it inline) |
| `--pt-month-calendar-event-fg` | `#ffffff` | event text (per-event `textColor` overrides it inline) |
| `--pt-month-calendar-event-hover-bg` | `rgb(0 0 0 / 0.08)` | translucent overlay on a hovered event |
| `--pt-month-calendar-more-fg` | `#1d4ed8` | "+N more" link text |
| `--pt-month-calendar-loading-bg` | `rgb(255 255 255 / 0.7)` | loading overlay |
| `--pt-month-calendar-button-bg` | `#ffffff` | toolbar button background |
| `--pt-month-calendar-button-fg` | `#18181b` | toolbar button text |
| `--pt-month-calendar-button-border-color` | `#d4d4d8` | toolbar button border |
| `--pt-month-calendar-button-hover-bg` | `#f4f4f5` | toolbar button hover background |
| `--pt-month-calendar-font-family` | `inherit` | font family (inherits the host app font by default) |
| `--pt-month-calendar-font-size` | `0.875rem` | base font size |
| `--pt-month-calendar-weekday-font-size` | `0.875rem` | weekday header size |
| `--pt-month-calendar-title-font-size` | `0.875rem` | toolbar title size |
| `--pt-month-calendar-title-weight` | `600` | toolbar title weight |
| `--pt-month-calendar-event-font-size` | `0.875rem` | event text size |
| `--pt-month-calendar-line-height` | `1.25` | line height |
| `--pt-month-calendar-gap` | `0.5rem` | gap between toolbar items |
| `--pt-month-calendar-padding` | `0.25rem` | toolbar, weekday and day cell padding |
| `--pt-month-calendar-event-padding` | `0.25rem` | event horizontal padding |
| `--pt-month-calendar-button-padding` | `0.25rem 0.5rem` | toolbar button padding |
| `--pt-month-calendar-border-width` | `1px` | day cell and button borders |
| `--pt-month-calendar-radius` | `0.25rem` | buttons, day-number badge, event dot |
| `--pt-month-calendar-event-radius` | `0.25rem` | event corners |
| `--pt-month-calendar-focus-ring-width` | `2px` | focus outline width |
| `--pt-month-calendar-focus-ring-offset` | `-0.125rem` | focus outline offset |
| `--pt-month-calendar-cell-min-height` | `6rem` | minimum day cell height |
| `--pt-month-calendar-lane-height` | `1.25rem` | event row height |
| `--pt-month-calendar-lane-gap` | `0.125rem` | gap between lanes and cell content |
| `--pt-month-calendar-dot-size` | `0.375rem` | dot of a timed event |
| `--pt-month-calendar-day-number-size` | `1.5rem` | day-number badge size |
| `--pt-month-calendar-scroll-max-height` | `10rem` | maximum height of a week row with `OverflowMode.Scroll` |
| `--pt-month-calendar-event-z-index` | `1` | stacking of event bars |
| `--pt-month-calendar-loading-z-index` | `2` | stacking of the loading overlay |
| `--pt-month-calendar-transition-duration` | `150ms` | toolbar button transitions |
| `--pt-month-calendar-outside-opacity` | `0.4` | days outside the shown month |

Override tokens on a wrapper class:

```css
.brand-calendar {
  --pt-month-calendar-border-color: #d6d3d1;
  --pt-month-calendar-today-bg: #fef3c7;
  --pt-month-calendar-event-radius: 2px;
}
```

```html
<section class="brand-calendar">
  <pt-month-calendar [events]="events" />
</section>
```

Dark theme with tokens only, on the consumer side:

```css
@media (prefers-color-scheme: dark) {
  .brand-calendar {
    --pt-month-calendar-bg: #18181b;
    --pt-month-calendar-fg: #e4e4e7;
    --pt-month-calendar-muted-fg: #a1a1aa;
    --pt-month-calendar-border-color: #3f3f46;
    --pt-month-calendar-weekend-bg: #1f1f23;
    --pt-month-calendar-today-bg: #1e3a8a;
    --pt-month-calendar-today-fg: #dbeafe;
    --pt-month-calendar-button-bg: #27272a;
    --pt-month-calendar-button-fg: #e4e4e7;
    --pt-month-calendar-button-border-color: #3f3f46;
    --pt-month-calendar-button-hover-bg: #3f3f46;
    --pt-month-calendar-more-fg: #93c5fd;
    --pt-month-calendar-focus-ring-color: #93c5fd;
    --pt-month-calendar-loading-bg: rgb(24 24 27 / 0.7);
  }
}
```

Per-event `color` and `textColor` set `--pt-month-calendar-event-bg` and `--pt-month-calendar-event-fg` inline on that event element only. They override the tokens for that event alone.

### i18n

Built-in dictionaries: `CALENDAR_I18N_EN`, `CALENDAR_I18N_RU`, `CALENDAR_I18N_PL`. Set a global dictionary with `provideCalendarI18n(dict | signal)`; the `i18n` input overrides it key by key.

### Clock

`CALENDAR_CLOCK` (`() => Date`) supplies "now" for today; override it in tests.
