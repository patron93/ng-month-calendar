# Tech stack

Approved by the user on 2026-12-04. Adding, removing or upgrading anything here needs explicit confirmation.

## Library runtime (peer dependencies)

| Package | Range |
| --- | --- |
| `@angular/core` | ^22.3.0 |
| `@angular/common` | ^22.3.0 |

Direct dependency: `tslib`. No other runtime dependencies; dates, time zones, locale data and plurals use the platform `Intl` APIs.

## Workspace

| Package | Version | Purpose |
| --- | --- | --- |
| `@angular/core`, `common`, `compiler`, `platform-browser` | 22.3.2 | Framework (demo + tests) |
| `@angular/compiler-cli` | 22.3.2 | AOT compiler |
| `@angular/platform-server` | 22.3.2 | SSR test (AC 17) |
| `@angular/cli`, `@angular/build` | 22.3.0 | CLI, builders, `@angular/build:unit-test` |
| `ng-packagr` | 22.3.0 | Library packaging |
| `typescript` | ~6.0.2 | Compiler (CLI requires >=6.0 <6.1) |
| `tslib` | ^2.3.0 | Helpers |
| `rxjs` | ~7.8.0 | Angular peer |
| `vitest` | ^5.0.0 | Test runner |
| `jsdom` | ^31.0.0 | DOM for tests (needs node >= 24.15.0) |
| `eslint` | 10.16.0 | Lint |
| `angular-eslint` | 22.8.0 | Angular lint rules |
| `typescript-eslint`, `@eslint/js` | 8.72.2, ^10.0.1 | Added by the angular-eslint schematic |

Not used: zone.js (zoneless), `@angular/router`, `@angular/forms`, `@angular/animations`.

## Runtime

Node 24.15.0+, npm 11. Browsers: last 2 versions of Chrome, Edge, Firefox, Safari.
