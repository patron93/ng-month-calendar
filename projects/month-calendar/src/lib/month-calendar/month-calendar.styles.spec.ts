/// <reference types="vite/client" />
// Source texts loaded by Vite at build time (same pattern as engine-imports.spec.ts).
const stylesheetSources = import.meta.glob<string>('./month-calendar.component.css', { query: '?raw', import: 'default', eager: true });
const stylesheet = stylesheetSources['./month-calendar.component.css'];
const readmeSources = import.meta.glob<string>('../../../README.md', { query: '?raw', import: 'default', eager: true });
const readme = readmeSources['../../../README.md'];

// CSS named color keywords (CSS Color 4, sRGB list). Lowercased.
const NAMED_COLORS = new Set(
  `aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood
  cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray
  darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen
  darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue
  firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew
  hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan
  lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray
  lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue
  mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred
  midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid
  palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple
  rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue
  slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white
  whitesmoke yellow yellowgreen`.split(/\s+/),
);

const ALLOWED_KEYWORDS = new Set(['transparent', 'inherit', 'currentcolor', 'initial', 'unset', 'none']);

// Physical (non-logical) properties and keywords. Layout must follow `dir`, so these are banned.
const PHYSICAL_PATTERNS = [
  /(?<![\w-])(?:(?:margin|padding|border)-(?:left|right)(?:-[\w-]+)?|left|right|border-(?:top|bottom)-(?:left|right)-radius)\s*:/g,
  /(?<![\w-])text-align\s*:\s*(?:left|right)\b/g,
  /(?<![\w-])float\s*:\s*(?:left|right)\b/g,
];

function stripComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, '');
}

// Comments removed; inside `:host {}` only the `--_pt-month-calendar-*` default declarations are removed (they are the literal source).
function checkable(css: string): string {
  return stripComments(css).replace(
    /:host\s*\{([^}]*)\}/g,
    (_rule, body: string) => `:host {${body.replace(/--_pt-month-calendar-[\w-]+\s*:[^;]*;?/g, '')}}`,
  );
}

/** Returns one message per literal visual value, non-token var(), or unused `--_pt-month-calendar-*` default. Empty when clean. */
export function checkStyles(css: string): string[] {
  const source = stripComments(css);
  const text = checkable(css);
  const problems: string[] = [];

  for (const m of text.matchAll(/#[0-9a-fA-F]{3,8}\b/g)) {
    problems.push(`hex color ${m[0]}`);
  }

  for (const m of text.matchAll(/\b(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix|light-dark)\(/gi)) {
    problems.push(`color function ${m[0]}`);
  }

  for (const m of text.matchAll(/[A-Za-z_][\w-]*/g)) {
    const word = m[0].toLowerCase();
    if (NAMED_COLORS.has(word) && !ALLOWED_KEYWORDS.has(word)) {
      problems.push(`named color ${m[0]}`);
    }
  }

  // Identifiers are matched first so that digits inside names (h1, token-x-2) are never read as numbers.
  for (const m of text.matchAll(/([A-Za-z_][\w-]*)|(-?(?:\d+\.?\d*|\.\d+))([A-Za-z%]*)/g)) {
    const unit = m[3];
    if (m[2] !== undefined && unit && unit !== '%' && unit !== 'fr') {
      problems.push(`dimension ${m[0]} (unit must be % or fr)`);
    }
  }

  for (const m of text.matchAll(/(?<![\w-])(z-index|font-weight|line-height|opacity)\s*:\s*([^;}]*)/g)) {
    const value = m[2].trim();
    if (!value.startsWith('var(')) {
      problems.push(`${m[1]} must be a var(): ${m[1]}: ${value}`);
    }
  }

  for (const m of text.matchAll(/var\(\s*([^,)\s]*)/g)) {
    if (!/^--_?pt-month-calendar-[\w-]+$/.test(m[1])) {
      problems.push(`var(${m[1]}) is not --pt-month-calendar-* or --_pt-month-calendar-*`);
    }
  }

  const hostBodies = [...source.matchAll(/:host\s*\{([^}]*)\}/g)].map((m) => m[1]).join('\n');
  for (const m of hostBodies.matchAll(/--_pt-month-calendar-([\w-]+)\s*:/g)) {
    const name = m[1];
    const use = new RegExp(`var\\(\\s*--pt-month-calendar-${name}\\s*,\\s*var\\(\\s*--_pt-month-calendar-${name}\\s*\\)\\s*\\)`);
    if (!use.test(text)) {
      problems.push(`--_pt-month-calendar-${name} has no var(--pt-month-calendar-${name}, var(--_pt-month-calendar-${name})) use`);
    }
  }

  return problems;
}

/** Returns every physical property or keyword found (RTL guard). Empty when clean. */
export function checkRtl(css: string): string[] {
  const text = stripComments(css);
  return PHYSICAL_PATTERNS.flatMap((pattern) => [...text.matchAll(pattern)].map((m) => m[0].trim()));
}

describe('month-calendar stylesheet guard (AC 15)', () => {
  it('the real stylesheet uses only tokens and logical values', () => {
    expect(checkStyles(stylesheet)).toEqual([]);
  });

  it('rejects hex colors', () => {
    expect(checkStyles('.a { color: #ff0000; }')).toEqual(['hex color #ff0000']);
  });

  it('rejects color functions', () => {
    const problems = checkStyles('.a { background: rgb(0 0 0 / 0.5); border-color: oklch(70% 0.1 200); }');
    expect(problems).toEqual(['color function rgb(', 'color function oklch(']);
  });

  it('rejects named colors but allows the keyword exceptions', () => {
    expect(checkStyles('.a { color: tomato; }')).toEqual(['named color tomato']);
    expect(checkStyles('.a { color: currentColor; background: transparent; border: 0 solid inherit; }')).toEqual([]);
  });

  it('rejects dimensions with units other than % and fr, but allows bare 0', () => {
    expect(checkStyles('.a { padding: 4px; transition: 150ms; }')).toEqual([
      'dimension 4px (unit must be % or fr)',
      'dimension 150ms (unit must be % or fr)',
    ]);
    expect(checkStyles('.a { padding: 0; inline-size: 100%; grid-template-columns: repeat(7, minmax(0, 1fr)); }')).toEqual([]);
  });

  it('rejects literal z-index, font-weight, line-height and opacity', () => {
    const problems = checkStyles('.a { z-index: 3; font-weight: 600; line-height: 1; opacity: 0.5; }');
    expect(problems).toHaveLength(4);
    expect(problems.join('\n')).toMatch(/z-index must be a var\(\)/);
    expect(problems.join('\n')).toMatch(/font-weight must be a var\(\)/);
    expect(problems.join('\n')).toMatch(/line-height must be a var\(\)/);
    expect(problems.join('\n')).toMatch(/opacity must be a var\(\)/);
  });

  it('rejects var() that is not --pt-month-calendar-* or --_pt-month-calendar-*', () => {
    expect(checkStyles('.a { color: var(--app-fg); }')).toEqual(['var(--app-fg) is not --pt-month-calendar-* or --_pt-month-calendar-*']);
  });

  it('rejects a --_pt-month-calendar-* default that no var(--pt-month-calendar-x, var(--_pt-month-calendar-x)) uses', () => {
    expect(checkStyles(':host { --_pt-month-calendar-orphan: var(--pt-month-calendar-a, var(--_pt-month-calendar-a)); }')).toEqual([
      '--_pt-month-calendar-orphan has no var(--pt-month-calendar-orphan, var(--_pt-month-calendar-orphan)) use',
    ]);
  });

  it('exempts only --_pt-month-calendar-* declarations inside :host, and ignores comments', () => {
    expect(checkStyles(':host { --_pt-month-calendar-a: #fff; color: #000; } .x { color: var(--pt-month-calendar-a, var(--_pt-month-calendar-a)); }')).toEqual([
      'hex color #000',
    ]);
    expect(checkStyles('/* color: #fff; padding: 4px */ .a { color: var(--pt-month-calendar-a, inherit); }')).toEqual([]);
  });

  it('reads declarations that span several lines', () => {
    expect(checkStyles('.a {\n  color:\n    var(--app-fg);\n}')).toEqual([
      'var(--app-fg) is not --pt-month-calendar-* or --_pt-month-calendar-*',
    ]);
  });
});

describe('month-calendar RTL guard', () => {
  it('the real stylesheet uses no physical properties', () => {
    expect(checkRtl(stylesheet)).toEqual([]);
  });

  it.each([
    ['margin-left: 1px', '.a { margin-left: 1px; }'],
    ['padding-right: 0', '.a { padding-right: 0; }'],
    ['border-right-width', '.a { border-right-width: 1px; }'],
    ['border-left', '.a { border-left: 1px solid var(--pt-month-calendar-x, var(--_pt-month-calendar-x)); }'],
    ['text-align: right', '.a { text-align: right; }'],
    ['float: left', '.a { float: left; }'],
    ['left', '.a { left: 0; }'],
    ['border-top-left-radius', '.a { border-top-left-radius: 0; }'],
  ])('rejects %s', (_label, fixture) => {
    expect(checkRtl(fixture)).toHaveLength(1);
  });

  it('accepts logical equivalents', () => {
    expect(checkRtl('.a { margin-inline-start: 1px; text-align: start; float: inline-start; inset-inline-end: 0; }')).toEqual([]);
  });

  it('rejects physical properties split across lines', () => {
    expect(checkRtl('.a {\n  margin-left:\n    1px;\n}')).toHaveLength(1);
  });
});

describe('month-calendar token documentation guard', () => {
  it('documents every --pt-month-calendar-* token used in the stylesheet in the README', () => {
    const tokens = new Set(stripComments(stylesheet).match(/--pt-month-calendar-[\w-]+/g) ?? []);
    const missing = [...tokens].filter((token) => !new RegExp(`${token}(?![\\w-])`).test(readme));
    expect(missing).toEqual([]);
  });
});
