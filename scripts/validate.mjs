#!/usr/bin/env node
// Project gate: runs each step in order and stops at the first failure.
import { spawnSync } from 'node:child_process';

const isWindows = process.platform === 'win32';

const steps = [
  { name: 'npm run policy:lint', cmd: 'npm', args: ['run', 'policy:lint'] },
  // Node 21+ takes glob patterns, not directories, so the pattern is passed unexpanded.
  { name: 'node --test scripts/*.test.mjs', cmd: process.execPath, args: ['--test', 'scripts/*.test.mjs'] },
  { name: 'npm run lint', cmd: 'npm', args: ['run', 'lint'] },
  { name: 'ng test month-calendar --watch=false', cmd: 'npx', args: ['ng', 'test', 'month-calendar', '--watch=false'] },
  { name: 'ng build month-calendar', cmd: 'npx', args: ['ng', 'build', 'month-calendar'] },
  { name: 'ng test demo --watch=false', cmd: 'npx', args: ['ng', 'test', 'demo', '--watch=false'] },
  { name: 'ng build demo', cmd: 'npx', args: ['ng', 'build', 'demo'] },
];

for (const step of steps) {
  console.log(`▶ ${step.name}`);
  const result = spawnSync(step.cmd, step.args, {
    stdio: 'inherit',
    // npm and npx are .cmd shims on Windows and need a shell there; elsewhere run without one.
    shell: isWindows,
  });
  if (result.error || result.status !== 0) {
    console.log(`validate: FAIL at ${step.name}`);
    process.exit(1);
  }
}

console.log(`validate: pass (${steps.length} steps)`);
