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

### i18n

Built-in dictionaries: `CALENDAR_I18N_EN`, `CALENDAR_I18N_RU`, `CALENDAR_I18N_PL`. Set a global dictionary with `provideCalendarI18n(dict | signal)`; the `i18n` input overrides it key by key.

### Clock

`CALENDAR_CLOCK` (`() => Date`) supplies "now" for today; override it in tests.
