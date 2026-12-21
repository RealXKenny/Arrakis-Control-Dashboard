/**
 * Checks for recorded Console replies (#141), shared by `record-console-replies.mjs` (which talks to the Console and
 * prints a recording) and `apply-console-recording.mjs` (which writes a reviewed recording over the examples).
 *
 * A reply comes from the network, so it is untrusted even after redaction: CodeQL reported writing it to disk as
 * "Network data written to file" (js/http-to-file-access, alerts 46 and 52). The two steps are therefore split: the
 * recorder never writes a file, and `applyRecording` below, run offline without the Console key, writes only plain
 * JSON trees of bounded size, only over existing examples of listed routes, and only inside the examples folder. A
 * broken or hostile Console cannot plant unexpected content (control characters, prototype keys, very large or deeply
 * nested data, other files) in what the readers' tests load and what is reviewed and committed.
 */
import { readFileSync, realpathSync, renameSync, writeFileSync } from 'node:fs';
import { isAbsolute, join, relative, resolve, sep } from 'node:path';

import { RECORDABLE_ROUTES } from './console-routes.mjs';

/** Marks the recorder's output, so the apply step refuses anything else piped into it. */
export const RECORDING_FORMAT = 'arrakis-console-recording/1';
/** Largest recording the apply step reads: every example at its own limit would never be needed at once. */
export const MAX_RECORDING = 16 * 1024 * 1024;
/** Example file names: lower case words joined by dashes, as in tests/fixtures/console. */
const EXAMPLE_FILE = /^[a-z0-9]+(?:-[a-z0-9]+)*\.json$/;

/** Deepest nesting a reply may have; the deepest example today is 6 levels. */
export const MAX_DEPTH = 24;
/** Longest string a reply may hold (config dumps are the longest, a few kilobytes). */
export const MAX_STRING = 20_000;
/** Largest example file, in characters of formatted JSON. */
export const MAX_FILE = 1024 * 1024;
/** Field names a reply may use: the Console's snake_case and camelCase names, plus spaces, dots and dashes. */
const KEY = /^[A-Za-z0-9_ .:-]{1,100}$/;
/** Names that would change an object's prototype when the example is read back with plain property access. */
const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
// Control characters other than tab, newline and carriage return.
const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/;

/**
 * Returns `reply` when it is a plain JSON tree within the limits above.
 * @param {unknown} reply The redacted reply, as produced by `JSON.parse` and the recorder's redactor.
 * @returns {object} The same reply.
 * @throws {Error} With a short reason (never the content) when the reply is not an object or array, nests deeper
 *   than MAX_DEPTH, holds a string over MAX_STRING or with control characters, a non-finite number, a field name
 *   outside KEY or one of UNSAFE_KEYS.
 */
export function checkedReply(reply) {
  if (!reply || typeof reply !== 'object') throw new Error('reply is not a JSON object or list');
  const visit = (value, depth) => {
    if (depth > MAX_DEPTH) throw new Error(`reply nests deeper than ${MAX_DEPTH} levels`);
    if (value === null || typeof value === 'boolean') return;
    if (typeof value === 'number') {
      if (!Number.isFinite(value)) throw new Error('reply holds a number that is not finite');
      return;
    }
    if (typeof value === 'string') {
      if (value.length > MAX_STRING) throw new Error(`reply holds a string over ${MAX_STRING} characters`);
      if (CONTROL.test(value)) throw new Error('reply holds control characters');
      return;
    }
    if (Array.isArray(value)) {
      for (const entry of value) visit(entry, depth + 1);
      return;
    }
    if (typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype) {
      for (const [key, entry] of Object.entries(value)) {
        if (!KEY.test(key) || UNSAFE_KEYS.has(key)) throw new Error('reply holds an unexpected field name');
        visit(entry, depth + 1);
      }
      return;
    }
    throw new Error('reply holds a value that is not JSON');
  };
  visit(reply, 0);
  return reply;
}

/**
 * Formats a checked example file's content.
 * @param {object} example The example to write: route, source, notes and the checked reply.
 * @returns {string} Two-space formatted JSON with a final newline.
 * @throws {Error} When the formatted file is over MAX_FILE characters.
 */
export function exampleFileText(example) {
  const text = `${JSON.stringify(example, null, 2)}\n`;
  if (text.length > MAX_FILE) throw new Error(`example over ${MAX_FILE} characters`);
  return text;
}

/**
 * Resolves the recorder's `--out` folder and refuses any folder outside `tests/fixtures/console` of this checkout,
 * so recorded replies can only replace the committed examples.
 * @param {string} root The repository root.
 * @param {string} out The `--out` argument, relative to the working directory or absolute.
 * @returns {string} The real path of the folder.
 * @throws {Error} When the folder does not exist or is outside the examples folder.
 */
export function examplesFolder(root, out) {
  const allowed = realpathSync(resolve(root, 'tests/fixtures/console'));
  const folder = realpathSync(resolve(out));
  const inside = relative(allowed, folder);
  if (inside === '' || (!isAbsolute(inside) && inside !== '..' && !inside.startsWith(`..${sep}`))) return folder;
  throw new Error('--out must be tests/fixtures/console or a folder inside it');
}

/**
 * Writes a recording made by `record-console-replies.mjs` over the examples it names.
 *
 * Every entry is checked again here, because the recording may have been edited or come from anywhere: the format
 * marker, a plain example file name that already exists in the folder, a route that is listed in `console-routes.mjs`
 * and equal to the existing example's route, `source: 'recorded'`, a string note and a reply that passes
 * `checkedReply`. Nothing is written unless every entry passes. Each file is written to a temporary name and renamed,
 * so an interrupted run never leaves half an example.
 * @param {string} root The repository root.
 * @param {string} out The examples folder (`--out`), checked with `examplesFolder`.
 * @param {string} text The recording, as JSON text.
 * @returns {string[]} The example files written, in order.
 * @throws {Error} With a short reason (and the file name, never its content) when anything does not pass.
 */
export function applyRecording(root, out, text) {
  if (text.length > MAX_RECORDING) throw new Error(`recording over ${MAX_RECORDING} characters`);
  const folder = examplesFolder(root, out);
  let recording;
  try {
    recording = JSON.parse(text);
  } catch {
    throw new Error('recording is not JSON');
  }
  if (!recording || recording.format !== RECORDING_FORMAT || !Array.isArray(recording.examples))
    throw new Error('not a recording from record-console-replies.mjs');
  const seen = new Set();
  const writes = recording.examples.map((entry) => {
    const file = entry?.file;
    if (typeof file !== 'string' || !EXAMPLE_FILE.test(file) || seen.has(file))
      throw new Error('recording names an invalid or repeated example file');
    seen.add(file);
    const path = join(folder, file);
    let current;
    try {
      current = JSON.parse(readFileSync(path, 'utf8'));
    } catch {
      throw new Error(`${file}: no existing example to replace`);
    }
    const example = entry.example;
    const route = typeof example?.route === 'string' ? example.route : '';
    const listed = RECORDABLE_ROUTES.some((listedPath) => route === `GET ${listedPath}`);
    if (!listed || route !== current.route) throw new Error(`${file}: route is not the example's listed route`);
    if (
      Object.keys(example).sort().join() !== 'notes,reply,route,source' ||
      example.source !== 'recorded' ||
      typeof example.notes !== 'string' ||
      example.notes.length > 500
    )
      throw new Error(`${file}: example fields are not the recorder's`);
    checkedReply(example.reply);
    return { path, text: exampleFileText(example), file };
  });
  for (const { path, text: content } of writes) {
    const staging = `${path}.recording`;
    writeFileSync(staging, content, { flag: 'w', mode: 0o644 });
    renameSync(staging, path);
  }
  return writes.map(({ file }) => file);
}
