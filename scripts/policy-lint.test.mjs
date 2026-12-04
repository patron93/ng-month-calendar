import { after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { lintRepo } from './policy-lint.mjs';

const scriptPath = resolve(dirname(fileURLToPath(import.meta.url)), 'policy-lint.mjs');
const roots = [];

after(() => {
  for (const root of roots) rmSync(root, { recursive: true, force: true });
});

/** Writes a fixture repo; `files` maps relative paths to content. Defaults form a passing repo. */
function makeRepo(files = {}) {
  const root = mkdtempSync(join(tmpdir(), 'policy-lint-'));
  roots.push(root);
  const defaults = {
    'docs/features/001-month-calendar.md': '# 001 — Month calendar\n',
    'docs/README.md': '# Docs\n\n1. [001](features/001-month-calendar.md)\n',
    'CLAUDE.md': 'Shipped now: workspace scaffold\n',
    '.claude/sdd.json': '{ "ci": "manual", "protectedBranches": ["main"] }\n',
  };
  for (const [path, content] of Object.entries({ ...defaults, ...files })) {
    if (content === null) continue;
    const full = join(root, path);
    mkdirSync(dirname(full), { recursive: true });
    writeFileSync(full, content);
  }
  return root;
}

describe('policy-lint', () => {
  it('passes a conforming repository', () => {
    assert.deepEqual(lintRepo(makeRepo()), []);
  });

  it('rule a: rejects a feature spec whose name does not match NNN-slug.md', () => {
    const root = makeRepo({
      'docs/features/01-bad.md': '# bad\n',
      'docs/README.md': '1. [001](features/001-month-calendar.md)\n2. [bad](features/01-bad.md)\n',
    });
    const errors = lintRepo(root);
    assert.equal(errors.length, 1);
    assert.match(errors[0], /01-bad\.md: name must match/);
  });

  it('rule b: rejects two feature specs sharing a number', () => {
    const root = makeRepo({
      'docs/features/001-other.md': '# other\n',
      'docs/README.md': '1. [001](features/001-month-calendar.md)\n2. [o](features/001-other.md)\n',
    });
    const errors = lintRepo(root);
    assert.equal(errors.length, 1);
    assert.match(errors[0], /duplicate feature number 001/);
  });

  it('rule c: rejects a feature spec missing from docs/README.md', () => {
    const root = makeRepo({
      'docs/features/002-unlinked.md': '# unlinked\n',
      'docs/README.md': '1. [001](features/001-month-calendar.md)\n',
    });
    const errors = lintRepo(root);
    assert.equal(errors.length, 1);
    assert.match(errors[0], /002-unlinked\.md: not linked from docs\/README\.md/);
  });

  it('rule d: rejects CLAUDE.md without a "Shipped now:" line', () => {
    const errors = lintRepo(makeRepo({ 'CLAUDE.md': '# Project\n\nShipped later: nothing\n' }));
    assert.equal(errors.length, 1);
    assert.match(errors[0], /CLAUDE\.md: no line starting with "Shipped now:"/);
  });

  it('rule d: rejects a missing CLAUDE.md', () => {
    const errors = lintRepo(makeRepo({ 'CLAUDE.md': null }));
    assert.equal(errors.length, 1);
    assert.match(errors[0], /CLAUDE\.md: missing/);
  });

  it('rule e: rejects a .claude/sdd.json with an unknown ci mode', () => {
    const errors = lintRepo(makeRepo({ '.claude/sdd.json': '{ "ci": "sometimes" }\n' }));
    assert.equal(errors.length, 1);
    assert.match(errors[0], /"ci" must be one of "manual", "required"/);
  });

  it('rule e: rejects a .claude/sdd.json that is not valid JSON', () => {
    const errors = lintRepo(makeRepo({ '.claude/sdd.json': '{ "ci": "manual",\n' }));
    assert.equal(errors.length, 1);
    assert.match(errors[0], /\.claude\/sdd\.json: invalid JSON/);
  });

  it('CLI prints ok and exits 0 on a conforming repository', () => {
    const result = spawnSync(process.execPath, [scriptPath], { cwd: makeRepo(), encoding: 'utf8' });
    assert.equal(result.status, 0);
    assert.equal(result.stdout.trim(), 'policy:lint: ok');
  });
});
