// @vitest-environment node
// Approach (a): per-file Vitest `node` environment (docblock above). `@angular/build:unit-test`
// honours it, so jsdom is not installed for this file and `window`, `document`,
// `matchMedia` and `requestAnimationFrame` are unavailable during the render.
// Every other spec keeps the jsdom runner default.
//
// Harness quirks handled below:
// - The shared test setup already created a browser testing platform; it is destroyed first so
//   `renderApplication` builds a real server platform.
// - Angular keeps the first DOM adapter ever registered (the test setup's browser adapter, which
//   reads the `document` global in dev mode to resolve the base href). Dev mode is switched off
//   for the render so that dev-only path is skipped; nothing else touches browser globals.
import '@angular/compiler';
import { Component, destroyPlatform, LOCALE_ID, provideZonelessChangeDetection } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';

import { CALENDAR_CLOCK } from '../clock';
import { CalendarEvent, WeeksMode } from '../engine';
import { MonthCalendarComponent } from './month-calendar.component';

const EVENTS: CalendarEvent[] = [
  { id: 1, title: 'Standup', start: '2026-12-10T09:00:00', end: '2026-12-10T09:30:00' },
  { id: 2, title: 'Conference', start: '2026-12-14', end: '2026-12-16', isAllDay: true },
];

@Component({
  selector: 'pt-ssr-host',
  imports: [MonthCalendarComponent],
  template: `<pt-month-calendar
    [viewDate]="viewDate"
    [events]="events"
    locale="en-US"
    timeZone="Europe/Warsaw"
    [weeks]="weeks"
  />`,
})
class HostComponent {
  readonly viewDate = new Date('2026-12-15T12:00:00Z');
  readonly weeks = WeeksMode.Fixed;
  readonly events = EVENTS;
}

async function render(): Promise<string> {
  const globals = globalThis as { ngDevMode?: unknown };
  const devMode = globals.ngDevMode;
  globals.ngDevMode = false;
  try {
    return await renderApplication(
      (context) =>
        bootstrapApplication(
          HostComponent,
          {
            providers: [
              provideZonelessChangeDetection(),
              provideServerRendering(),
              { provide: CALENDAR_CLOCK, useValue: () => new Date('2026-12-04T12:00:00Z') },
              { provide: LOCALE_ID, useValue: 'en-US' },
            ],
          },
          context,
        ),
      { document: '<html><body><pt-ssr-host></pt-ssr-host></body></html>' },
    );
  } finally {
    globals.ngDevMode = devMode;
  }
}

describe('MonthCalendarComponent SSR', () => {
  beforeAll(() => destroyPlatform());
  afterEach(() => destroyPlatform());

  it('renders the grid on the server without browser globals', async () => {
    for (const name of ['window', 'document', 'matchMedia', 'requestAnimationFrame']) {
      expect(name in globalThis).toBe(false);
    }

    const html = await render();

    expect(html).toContain('role="grid"');
    expect(html.match(/role="gridcell"/g)).toHaveLength(42);
    expect(html).toContain('Standup');
    expect(html).toContain('pt-month-calendar__grid');
    expect(html).toContain('pt-month-calendar__event_bar');
  });
});
