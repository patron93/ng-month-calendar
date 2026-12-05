/// <reference types="vite/client" />
import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { CALENDAR_CLOCK, CALENDAR_I18N_EN, MonthCalendarComponent, provideCalendarI18n } from 'ng-month-calendar';
import { App } from './app';
import { calendarDictionary } from './app.config';

const FIXED_NOW = '2026-12-15T10:00:00Z';

// Source texts of every demo file, loaded by Vite at build time.
const demoSources = import.meta.glob<string>('../**/*.ts', { query: '?raw', import: 'default', eager: true });

/** Module specifiers of every static import, dynamic import and re-export in a source text. */
function importSpecifiers(source: string): string[] {
  const pattern = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)['"]([^'"]+)['"]/g;
  return [...source.matchAll(pattern)].map((match) => match[1]);
}

describe('demo app', () => {
  let fixture: ComponentFixture<App>;

  beforeEach(async () => {
    calendarDictionary.set(CALENDAR_I18N_EN);
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideZonelessChangeDetection(),
        provideCalendarI18n(calendarDictionary),
        { provide: CALENDAR_CLOCK, useValue: () => new Date(FIXED_NOW) },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(App);
    fixture.detectChanges();
  });

  /** Re-checks the condition after each change-detection pass and a short real wait (resource load is 300 ms). */
  async function settle(condition: () => boolean): Promise<void> {
    for (let attempt = 0; attempt < 100; attempt++) {
      fixture.detectChanges();
      await fixture.whenStable();
      if (condition()) {
        return;
      }
      await new Promise((resolve) => setTimeout(resolve, 20));
    }
    throw new Error('condition not reached');
  }

  function calendarElements(): HTMLElement[] {
    return fixture.debugElement.queryAll(By.css('pt-month-calendar')).map((el) => el.nativeElement as HTMLElement);
  }

  it('renders the four example calendars', () => {
    expect(calendarElements().length).toBe(4);
  });

  it('moves the lazy-loading calendar to January 2027 and reports the new range', async () => {
    const first = fixture.debugElement.queryAll(By.directive(MonthCalendarComponent))[1]
      .componentInstance as MonthCalendarComponent;

    first.next();

    await settle(() => fixture.componentInstance.range()?.start === '2026-12-28');
    expect(fixture.componentInstance.range()?.end).toBe('2027-02-07');
    expect(calendarElements()[1].textContent).toContain('January 2027');
  });

  it('switches the calendar language to ru through the global dictionary', async () => {
    const ruButton = fixture.debugElement
      .queryAll(By.css('button'))
      .find((el) => (el.nativeElement as HTMLElement).textContent?.trim() === 'ru');
    expect(ruButton).toBeDefined();

    (ruButton?.nativeElement as HTMLButtonElement).click();

    const todayText = (): string | undefined =>
      calendarElements()[1].querySelector('.pt-month-calendar__today')?.textContent?.trim();
    await settle(() => todayText() === 'Сегодня');
    expect(todayText()).toBe('Сегодня');
  });

  it('imports the library only through its public API', () => {
    // This spec is skipped: it holds the negative sample below, which must not trip the scan.
    const files = Object.entries(demoSources).filter(([file]) => !file.endsWith('app.spec.ts'));
    expect(files.length).toBeGreaterThan(0);
    for (const [file, source] of files) {
      for (const specifier of importSpecifiers(source)) {
        const internal = specifier.includes('projects/month-calendar') || specifier.includes('/lib/');
        expect(internal, `${file} imports ${specifier}`).toBe(false);
      }
    }
  });

  it('flags an internal library import in the scanner itself', () => {
    const sample = "import { X } from 'projects/month-calendar/src/lib/engine/grid';";
    expect(importSpecifiers(sample)).toEqual(['projects/month-calendar/src/lib/engine/grid']);
  });
});
