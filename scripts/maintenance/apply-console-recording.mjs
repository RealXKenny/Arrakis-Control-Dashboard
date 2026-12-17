#!/usr/bin/env node
/**
 * Writes a reviewed Console recording over the examples in `tests/fixtures/console/` (#141).
 *
 *   node scripts/maintenance/record-console-replies.mjs --player 123 ... > recording.json
 *   node scripts/maintenance/apply-console-recording.mjs [--out tests/fixtures/console] < recording.json
 *
 * Runs offline: it needs no Console key and makes no network request. Every entry is checked again before anything is
 * written (see `applyRecording` in console-reply-check.mjs); one bad entry writes nothing. Then review the diff and run
 * `npx vitest run tests/unit/console-replies`.
 */
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

import { applyRecording, MAX_RECORDING } from './console-reply-check.mjs';

const { values: args } = parseArgs({ options: { out: { type: 'string', default: 'tests/fixtures/console' } } });

let text = '';
process.stdin.setEncoding('utf8');
for await (const chunk of process.stdin) {
  text += chunk;
  if (text.length > MAX_RECORDING) break;
}
try {
  const written = applyRecording(resolve(dirname(fileURLToPath(import.meta.url)), '../..'), args.out, text);
  for (const file of written) console.log(`wrote ${file}`);
  console.log(
    `${written.length} example(s) written. Review the diff, then run: npx vitest run tests/unit/console-replies`,
  );
} catch (error) {
  console.error(`Nothing written: ${error instanceof Error ? error.message.slice(0, 200) : 'error'}`);
  process.exit(1);
}
