# Code style

Conventions for `projects/month-calendar`. Applied by hand: no `@stylistic` lint and no new dependencies. Reviewers check them.

## Layout

- Each folder has an `index.ts` barrel. Use `export type {...}` for type-only exports.
- Folders: the engine is split by theme (`date-time`, `grid`, `events`, `layout`, `keyboard`); one folder per directive (`directives/pt-<name>/`); the component folder is named after the component (`month-calendar/`).
- File suffixes: `*.models.ts` (types, interfaces, enums), `*.constants.ts` (UPPER_SNAKE values), `*.helpers.ts` (functions), `*.component.ts` / `*.directive.ts` (classes).
- No top-level declarations in `*.component.ts`.
- Specs sit next to the code as `<name>.spec.ts`.

## Formatting

- Single quotes, semicolons, max 100 columns, trailing commas in multiline lists.
- Arrow functions omit parentheses around a single parameter.
- `imports: [` arrays list one entry per line.
- Import groups: `@angular`, then third-party, then relative; a blank line between groups.
- Templates: one attribute per line when there are several; element content on its own line; empty component (custom) elements self-closing — native HTML elements such as `<span>` cannot self-close in Angular templates. Long `ngTemplateOutletContext` object literals stay inline and split across lines, not wrapped in method calls.

## Members and naming

- Member order: fields, getters/setters, constructor, lifecycle hooks, public, protected, private methods.
- Private members use `#` (with `readonly` where possible). Dependencies come only from `inject()`.
- Booleans are named `is*`, `has*`, or `can*`, including in the public model.
- No cryptic abbreviations: `options` not `opts`, `template` not `tpl`; no `dow`, `mins`, `hi`/`lo`/`mid`, `m`. Allowed: `ctx`, `i`/`j`/`k`, `T`.
- Numbers other than `0` and `1` live in `*.constants.ts` as UPPER_SNAKE constants.
- Regex capture groups are read by array destructuring.
- Unused parameters start with `_`. Comments are in English.
- Enums: string enums for option values, numeric `DayOfWeek`. Templates expose an enum with `protected readonly OverflowMode = OverflowMode;` and bind `[overflow]="OverflowMode.Expand"`.

## Public names (0.1.0)

- Prefix `pt`: selector `pt-month-calendar`; directives `ng-template[ptToolbar|ptWeekdayHeader|ptDay|ptDayNumber|ptEvent|ptMore|ptLoading]`; inputs `ptDayOf`, `ptEventOf`, `ptMoreOf`; classes `Pt*Directive`; contexts `Pt*Context`.
- BEM: host block `pt-month-calendar`, elements `pt-month-calendar__x`, modifiers with a single underscore (`pt-month-calendar_overflow-more`, `pt-month-calendar__event_bar`, `pt-month-calendar__event_timed`). Data attributes are unchanged.
- CSS tokens: `--pt-month-calendar-<name>`; private `--_pt-month-calendar-<name>`. Stylesheets stay plain CSS.
- Kept names: `MonthCalendarComponent`, `CALENDAR_CLOCK`, `CALENDAR_I18N*`, `provideCalendarI18n` (returns `Provider`), `Calendar*` types.
- `projects/month-calendar/package.json` version is `0.1.1`.
- `projects/month-calendar/CHANGELOG.md` is the only file that keeps the pre-0.1.0 names (rename table).
