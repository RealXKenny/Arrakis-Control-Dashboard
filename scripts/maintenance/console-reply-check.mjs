/**
 * Checks a Console reply before `record-console-replies.mjs` writes it over a committed example (#141).
 *
 * The reply comes from the network, so it is untrusted even after redaction: CodeQL reports writing it to disk as
 * "Network data written to file" (js/http-to-file-access). The recorder therefore only writes a reply that is a plain
 * JSON tree of bounded size, and only into the examples folder, so a broken or hostile Console cannot plant
 * unexpected content (control characters, prototype keys, very large or deeply nested data) in files that the
 * readers' tests load and that are reviewed and committed.
 */
import { realpathSync } from 'node:fs';
import { isAbsolute, relative, resolve, sep } from 'node:path';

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
