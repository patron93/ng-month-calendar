# Design principles: reuse without over-engineering

Sections 1–5 are project-agnostic and meant to move to the shared layer later; the last section is specific to this repository.

## 1. Search before you write

- Before adding a function, type, constant, component, directive, or style, search the repository for the same behavior:
  - by likely names and synonyms (`format`/`to`/`parse`, `key`/`id`, `compare`/`sort`/`order`);
  - by the input type it takes;
  - by the platform API it would wrap (`Intl.DateTimeFormat`, `Date.UTC`, `localeCompare`, `structuredClone`).
- Look in the owning module first, then in the modules it may depend on (module map).
- Found it: use it. Found something close: extend it only when the change is small and keeps its single purpose (section 3). Otherwise write a new one and say why in the report.
- Prefer platform built-ins and already-approved dependencies over a new helper.

## 2. When to extract shared code

- Two copies of the same knowledge (one business rule, one format, one constant): extract when they must change together; otherwise leave them.
- Three or more copies of the same logic: extract.
- Put the shared code in the lowest module every caller may depend on. Never make a lower module depend on a higher one to share code.
- On extraction, replace every copy in the same change (search again after writing the helper). Never add a shared helper while the old copies stay.
- Test the shared helper once, next to it; callers' tests do not re-test its cases.

## 3. When not to merge

- Code that looks alike but changes for different reasons stays separate (accidental duplication).
- If sharing needs a boolean flag, a mode parameter, or a callback that only one caller uses, keep two functions.
- Do not widen a public or published API only to remove a duplicate in internal, demo, or test code; a small local copy is cheaper.
- A one- to three-line expression does not need a helper.
- Tests may repeat setup when it keeps each test readable on its own.

## 4. No over-engineering (KISS, YAGNI)

- Solve the stated requirement. No options, parameters, or extension points "for later".
- No interface, abstract class, factory, injection token, or generic type parameter with a single implementation or use — unless a test needs a fake or the spec asks for a public extension point.
- No wrapper or layer that only forwards calls.
- Prefer a plain function over a class, a class over a hierarchy, and plain data over configuration.
- Do not split a file until it has more than one reason to change.
- A new dependency needs user approval (architecture & dependency confirmation).

## 5. Report

The final report or PR description lists, when any apply:

- existing code reused;
- helpers extracted, with the copies they replaced;
- duplicates kept on purpose, and why (section 3).

## In this repository

- Functions live in `*.helpers.ts`, so the helper catalog is one search away:
  `grep -rn "^export function" projects --include="*.helpers.ts"`.
- Where shared code lives (folders under `projects/`):

| Topic | Folder |
| --- | --- |
| Date keys, day arithmetic, time zones, `Intl` formatting, locale data | `month-calendar/src/lib/engine/date-time/` |
| Event normalization and ordering | `month-calendar/src/lib/engine/events/` |
| Month grid, visible range, navigation | `month-calendar/src/lib/engine/grid/` |
| Week layout, overflow, month view | `month-calendar/src/lib/engine/layout/` |
| Keyboard focus | `month-calendar/src/lib/engine/keyboard/` |
| i18n | `month-calendar/src/lib/i18n/` |
| Demo-wide utilities | `demo/src/app/demo-utils.ts` |
| Calendar widget (demo) | `demo/src/app/calendar-widget/` |

- The demo imports only the library's public API (`ng-month-calendar`), which re-exports the engine barrels. Before writing a date or event helper in the demo, check `projects/month-calendar/src/lib/engine/index.ts`: helpers such as `addDays` and `toDateKey` are already public.
- Module boundaries: [02-modules.md](02-modules.md).
