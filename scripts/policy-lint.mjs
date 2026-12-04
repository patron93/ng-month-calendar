#!/usr/bin/env node
// Repository policy checks: feature spec naming and index, CLAUDE.md status line, SDD project config.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const FEATURE_NAME = /^\d{3}-[a-z0-9-]+\.md$/;
const FEATURE_NUMBER = /^(\d{3})-/;
const CI_MODES = ['manual', 'required'];

/**
 * Lints the repository rooted at `rootDir`.
 * @param {string} rootDir
 * @returns {string[]} error messages; empty when the repository passes.
 */
export function lintRepo(rootDir) {
  const errors = [];
  const featuresDir = join(rootDir, 'docs', 'features');
  const features = existsSync(featuresDir)
    ? readdirSync(featuresDir).filter((name) => statSync(join(featuresDir, name)).isFile()).sort()
    : [];

  // a. file names
  for (const name of features) {
    if (!FEATURE_NAME.test(name)) {
      errors.push(`docs/features/${name}: name must match NNN-slug.md (3 digits, lowercase slug)`);
    }
  }

  // b. unique numbers
  const byNumber = new Map();
  for (const name of features) {
    const match = FEATURE_NUMBER.exec(name);
    if (!match) continue;
    byNumber.set(match[1], [...(byNumber.get(match[1]) ?? []), name]);
  }
  for (const [number, names] of byNumber) {
    if (names.length > 1) {
      errors.push(`docs/features: duplicate feature number ${number} (${names.join(', ')})`);
    }
  }

  // c. every spec is linked from the docs index
  const indexPath = join(rootDir, 'docs', 'README.md');
  const index = existsSync(indexPath) ? readFileSync(indexPath, 'utf8') : '';
  for (const name of features) {
    if (!index.includes(`features/${name}`)) {
      errors.push(`docs/features/${name}: not linked from docs/README.md`);
    }
  }

  // d. CLAUDE.md status line
  const claudePath = join(rootDir, 'CLAUDE.md');
  if (!existsSync(claudePath)) {
    errors.push('CLAUDE.md: missing');
  } else if (!readFileSync(claudePath, 'utf8').split(/\r?\n/).some((line) => line.startsWith('Shipped now:'))) {
    errors.push('CLAUDE.md: no line starting with "Shipped now:"');
  }

  // e. SDD project config
  const sddPath = join(rootDir, '.claude', 'sdd.json');
  if (!existsSync(sddPath)) {
    errors.push('.claude/sdd.json: missing');
  } else {
    let config;
    try {
      config = JSON.parse(readFileSync(sddPath, 'utf8'));
    } catch (error) {
      errors.push(`.claude/sdd.json: invalid JSON (${error.message})`);
    }
    if (config !== undefined && !CI_MODES.includes(config?.ci)) {
      errors.push(`.claude/sdd.json: "ci" must be one of ${CI_MODES.map((mode) => `"${mode}"`).join(', ')}`);
    }
  }

  return errors;
}

const isMain = process.argv[1] !== undefined
  && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;

if (isMain) {
  const errors = lintRepo(process.cwd());
  if (errors.length > 0) {
    for (const error of errors) console.error(`policy:lint: ${error}`);
    process.exit(1);
  }
  console.log('policy:lint: ok');
}
