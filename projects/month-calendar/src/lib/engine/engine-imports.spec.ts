/// <reference types="vite/client" />
// Source texts of every file in this directory, loaded by Vite at build time.
const sources = import.meta.glob<string>('./*.ts', {
  query: '?raw',
  import: 'default',
  eager: true,
});

describe('engine purity', () => {
  it('reads every engine source file', () => {
    expect(Object.keys(sources)).toEqual(
      expect.arrayContaining([
        './dates.helpers.ts',
        './grid.helpers.ts',
        './time-zone.helpers.ts',
        './engine.models.ts',
        './engine.constants.ts',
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
