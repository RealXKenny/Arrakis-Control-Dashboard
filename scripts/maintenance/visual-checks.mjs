#!/usr/bin/env node
/**
 * Runs the visual checks (#118): the `visual` Playwright project, which playwright.config.ts only defines while
 * VISUAL_CHECKS=1. Extra arguments go to Playwright, for example `npm run test:visual -- --update-snapshots`.
 *
 * Reference pictures are taken on the Visual Checks workflow's Ubuntu runner; pictures taken on another system differ
 * by a few pixels of font smoothing. See docs/development/visual-checks.md.
 */
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const cli = require.resolve('@playwright/test/cli');
const child = spawn(process.execPath, [cli, 'test', '--project=visual', ...process.argv.slice(2)], {
  stdio: 'inherit',
  env: { ...process.env, VISUAL_CHECKS: '1' },
});
child.on('exit', (code, signal) => process.exit(signal ? 1 : (code ?? 1)));
