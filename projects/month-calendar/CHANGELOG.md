# Changelog

## 0.1.1

Internal only: no public API change.

- Engine files are grouped by theme (`date-time`, `grid`, `events`, `layout`, `keyboard`); the component folder is `lib/month-calendar/`; each directive has its own folder.
- SSR is no longer a supported or tested target: the SSR test and the `@angular/platform-server` dev dependency are removed.

## 0.1.0

Breaking: the public API moves to the `pt` prefix, string modes become enums, and booleans
take the `is` prefix. Enum values equal the old string literals, so runtime values do not change.

| Area | 0.0.1 | 0.1.0 |
| --- | --- | --- |
| Component selector | `cal-month-calendar` | `pt-month-calendar` |
| Template directive selectors | `calToolbar`, `calWeekdayHeader`, `calDay`, `calDayNumber`, `calEvent`, `calMore`, `calLoading` | `ptToolbar`, `ptWeekdayHeader`, `ptDay`, `ptDayNumber`, `ptEvent`, `ptMore`, `ptLoading` |
| Directive inputs | `calDayOf`, `calEventOf`, `calMoreOf` | `ptDayOf`, `ptEventOf`, `ptMoreOf` |
| Directive classes | `CalToolbarDirective`, `CalWeekdayHeaderDirective`, `CalDayDirective`, `CalDayNumberDirective`, `CalEventDirective`, `CalMoreDirective`, `CalLoadingDirective` | `PtToolbarDirective`, `PtWeekdayHeaderDirective`, `PtDayDirective`, `PtDayNumberDirective`, `PtEventDirective`, `PtMoreDirective`, `PtLoadingDirective` |
| Context types | `Cal*Context` | `Pt*Context` |
| Loading input | `loading` | `isLoading` |
| Mode inputs | `'fixed' \| 'auto'`, `'span' \| 'repeat'`, `'more' \| 'scroll' \| 'expand'` | `WeeksMode`, `MultiDayMode`, `OverflowMode` enums |
| Enum types | string literal unions | `WeeksMode`, `MultiDayMode`, `OverflowMode`, `EventPosition`, `InvalidReason`, `DayOfWeek`, `KeyboardKey` |
| Event flags | `allDay`, `multiDay`, `continuesBefore`, `continuesAfter` | `isAllDay`, `isMultiDay`, `isContinuedBefore`, `isContinuedAfter` |
| Day context flag | `focused` | `isFocused` |
| Calendar event field | `allDay` | `isAllDay` |
| `eventLabel` argument | `{ title, timeLabel, allDay }` | `{ title, timeLabel, isAllDay }` |
| `focusTarget` option | `rtl` | `isRtl` |
| Locale option | `useIntlWeekInfo` | `canUseIntlWeekInfo` |
| Host class | `cal-month`, `cal-month--overflow-*` | `pt-month-calendar`, `pt-month-calendar_overflow-*` |
| Element classes | `cal-month__*` | `pt-month-calendar__*` |
| Event modifiers | `cal-month__event--bar`, `cal-month__event--timed` | `pt-month-calendar__event_bar`, `pt-month-calendar__event_timed` |
| Public CSS tokens | `--cal-*` | `--pt-month-calendar-*` |
| Private CSS tokens | `--_cal-*` | `--_pt-month-calendar-*` |
| Inline event tokens | `--cal-event-bg`, `--cal-event-fg`, `--_cal-span` | `--pt-month-calendar-event-bg`, `--pt-month-calendar-event-fg`, `--_pt-month-calendar-span` |
| Dev warning prefix | `[cal-month-calendar]` | `[pt-month-calendar]` |
| Clock | `lib/clock.ts` | `lib/clock/` (`CALENDAR_CLOCK` unchanged) |
| Directives | `lib/templates/template-directives.ts` | `lib/directives/` (one file per directive) |
| i18n files | `calendar-i18n.ts`, `en.ts`, `ru.ts`, `pl.ts` | `calendar-i18n.{models,constants,helpers,providers}.ts` |
| Engine files | `<area>.ts` | `<area>.helpers.ts`, `engine.models.ts`, `engine.constants.ts` |

Public exports keep their names except the renames above: `MonthCalendarComponent`,
`CALENDAR_CLOCK`, `CALENDAR_I18N*`, `provideCalendarI18n`, the `Calendar*` model types and all
engine functions are still exported.
