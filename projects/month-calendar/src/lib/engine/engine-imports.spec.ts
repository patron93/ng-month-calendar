/// <reference types="vite/client" />
// Source texts of every file in this directory, loaded by Vite at build time.
const sources = import.meta.glob<string>('./**/*.ts', {
  query: '?raw',
  import: 'default',
  eager: true,
});

describe('engine purity', () => {
  it('reads every engine source file', () => {
    expect(Object.keys(sources)).toEqual(
      expect.arrayContaining([
        './date-time/dates.helpers.ts',
        './date-time/time-zone.helpers.ts',
        './date-time/date-time.models.ts',
        './date-time/date-time.constants.ts',
        './grid/grid.helpers.ts',
        './grid/grid.models.ts',
        './events/events.helpers.ts',
        './layout/layout.helpers.ts',
        './keyboard/keyboard.helpers.ts',
      ]),
    );
  });

  it('imports nothing from @angular', () => {
    const angularImport =
      /\bfrom\s*['"]@angular\/|\bimport\s*\(\s*['"]@angular\/|\bimport\s+['"]@angular\//;
    for (const [name, source] of Object.entries(sources)) {
      expect(angularImport.test(source), `${name} imports @angular`).toBe(false);
    }
  });
});
