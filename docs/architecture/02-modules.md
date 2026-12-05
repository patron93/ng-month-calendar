# Modules

Dependencies point downward only.

| Module | Path | May depend on | Must not depend on |
| --- | --- | --- | --- |
| Engine | `projects/month-calendar/src/lib/engine/{date-time,grid,events,layout,keyboard}/` | platform `Intl`/`Date` only | anything `@angular/*`, component, i18n |
| i18n | `projects/month-calendar/src/lib/i18n/` | `@angular/core` (tokens, signals) | component |
| Component | `projects/month-calendar/src/lib/{month-calendar,directives,clock}/` | engine, i18n, `@angular/core`, `@angular/common` | demo |
| Public API | `projects/month-calendar/src/public-api.ts` | all library modules | — |
| Demo | `projects/demo/` | library public API only (`ng-month-calendar`) | `projects/month-calendar/src/lib/**` |

Rules:
- The engine is headless and framework-free; it must be usable from plain TypeScript.
- The engine never logs; it reports invalid events through an `onInvalid` callback. The component decides whether to warn (`isDevMode()`).
- File suffixes per folder: `*.models.ts` (types), `*.constants.ts` (UPPER_SNAKE values), `*.helpers.ts` (functions), `*.component.ts` / `*.directive.ts` (classes), `index.ts` (barrel); see [code style](03-code-style.md).
- Changing a boundary in this table needs user confirmation.
