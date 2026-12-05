# ng-month-calendar

Headless, fully customizable month-view event calendar for Angular 22 (library `projects/month-calendar`, demo app `projects/demo`).

Language: dialog Russian, artifacts English.

Shipped now: 001 month calendar (engine, component, templates, i18n en/ru/pl, a11y, tokens, demo)

## Commands

| Task | Command |
| --- | --- |
| Full gate (before every commit) | `npm run validate` |
| Local iteration (alias of full gate) | `npm run validate:changed` |
| Docs/policy consistency | `npm run policy:lint` |
| Lint | `npm run lint` |
| Library tests / build | `npx ng test month-calendar --watch=false` / `npx ng build month-calendar` |
| Demo tests / build / serve | `npx ng test demo --watch=false` / `npx ng build demo` / `npx ng serve demo` |
| New worktree | `git worktree add ../ng-month-calendar-<slug> -b agent/<slug> main` |

Use `npx ng` (workspace CLI 22.3), never a global `ng`.

## Docs

- Feature specs: [docs/README.md](docs/README.md)
- Tech stack: [docs/architecture/01-tech-stack.md](docs/architecture/01-tech-stack.md)
- Module map: [docs/architecture/02-modules.md](docs/architecture/02-modules.md)
- Code style: [docs/architecture/03-code-style.md](docs/architecture/03-code-style.md)
- Design principles (reuse, no over-engineering): [docs/architecture/04-design-principles.md](docs/architecture/04-design-principles.md); rule: [.claude/rules/design-principles.md](.claude/rules/design-principles.md)

## Delivery

`.claude/sdd.json` sets `"ci": "manual"`: no CI; the local `npm run validate` pass is the gate. Commits stay local unless the user asks to push.
