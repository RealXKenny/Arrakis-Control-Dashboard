#!/usr/bin/env node
/**
 * Records real Console replies for the example replies in `tests/fixtures/console/` (#141).
 *
 *   node scripts/maintenance/record-console-replies.mjs --player 123 --controller 456 [--base 789] [--vehicle 321] \
 *     [--guild 12] [--container 654] [--backup 9] [--only players-specs,bases-water] [--out tests/fixtures/console] \
 *     > recording.json
 *   node scripts/maintenance/apply-console-recording.mjs < recording.json
 *
 * Reads DUNE_API_URL and DUNE_API_KEY from the environment (never from arguments, never printed). Only GET routes are
 * recorded, one request each, so nothing on the server changes. Routes whose ids were not given are skipped and keep
 * their documented example. The Discord adapter read (`POST /api/integrations/discord/players/me`) needs the adapter
 * token and a Discord member, so it is never recorded here.
 *
 * Every reply is redacted before it is written, because these files are committed:
 * - The given ids become the examples' ids (player 101, controller 201, base 7001, vehicle 8001, guild 2,
 *   container 7201, backup 12), so the readers' cross-checks (a permission roster naming the controller) still hold.
 *   Every other id-like value becomes a stable stand-in (9000001, 9000002, ...), equal ids staying equal.
 * - Character, owner, guild and account names become "Player 1", "Guild 1", ... (equal names stay equal).
 * - Fields that look like credentials, addresses or emails, and config lines that name a password, token, key or
 *   secret, are replaced with "[redacted]".
 * - Lists are cut to their first ten entries.
 * A reply must also be a plain JSON tree within the limits in `console-reply-check.mjs` (no control characters or
 * prototype field names, bounded nesting and string size), and `--out` must be `tests/fixtures/console` or a folder
 * inside it.
 *
 * This script writes no files (CodeQL alerts 46 and 52, "Network data written to file"). It prints one JSON recording
 * to standard output and its progress to standard error. Save the output, review it, then write it over the examples
 * with `node scripts/maintenance/apply-console-recording.mjs < recording.json`, which runs offline without the key,
 * checks every entry again and only replaces existing examples of listed routes. The process that talks to the
 * Console and holds its key therefore never touches the repository.
 * Review the diff before committing a recording, then run `npx vitest run tests/unit/console-replies`: a failure there
 * means a reader no longer understands what the Console sends today.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

import { checkedReply, examplesFolder, RECORDING_FORMAT } from './console-reply-check.mjs';
import { RECORDABLE_ROUTES } from './console-routes.mjs';

const { values: args } = parseArgs({
  options: {
    player: { type: 'string' },
    controller: { type: 'string' },
    base: { type: 'string' },
    vehicle: { type: 'string' },
    guild: { type: 'string' },
    container: { type: 'string' },
    backup: { type: 'string' },
    only: { type: 'string' },
    out: { type: 'string', default: 'tests/fixtures/console' },
  },
});

const API_URL = process.env.DUNE_API_URL;
const API_KEY = process.env.DUNE_API_KEY;
if (!API_URL || !API_KEY) fail('Set DUNE_API_URL and DUNE_API_KEY in the environment.');
const origin = new URL(API_URL);
// The key is a bearer credential: send it only over HTTPS or to this machine.
if (origin.protocol !== 'https:' && !['localhost', '127.0.0.1', '[::1]'].includes(origin.hostname))
  fail('DUNE_API_URL must use HTTPS (or loopback).');

const ID = /^[1-9][0-9]{0,19}$/;
for (const name of ['player', 'controller', 'base', 'vehicle', 'guild', 'container', 'backup'])
  if (args[name] !== undefined && !ID.test(args[name])) fail(`--${name} must be a positive whole number.`);

/** The example ids the recorded ids are replaced with (see the fixtures and tests/unit/console-replies). */
const EXAMPLE_IDS = {
  player: '101',
  controller: '201',
  base: '7001',
  vehicle: '8001',
  guild: '2',
  container: '7201',
  backup: '12',
};
const MAX_BYTES = 4 * 1024 * 1024;
const MAX_LIST = 10;

/** Which given id fills each `{id}` of a route, from the segment before it. */
function idsFor(route) {
  const parts = route.split(' ')[1].split('/');
  const ids = [];
  for (let index = 0; index < parts.length; index++) {
    if (parts[index] !== '{id}') continue;
    const owner = { players: 'player', bases: 'base', vehicles: 'vehicle', guilds: 'guild', containers: 'container' }[
      parts[index - 1]
    ];
    const kind = parts[index - 1] === 'base-backups' ? 'backup' : owner;
    if (!kind || !args[kind]) return null;
    ids.push(args[kind]);
  }
  return ids;
}

function fail(message) {
  console.error(message);
  process.exit(1);
}

const NAME_KEY =
  /(^|_)(character|owner|player|guild|user|account|leader|member|seller|buyer|killer|victim)_?name$|^name$/i;
const SECRET_KEY = /password|passwd|secret|token|api_?key|auth|cookie|email|ip_?address|^ip$|address$/i;
const ID_KEY =
  /(^|_)(id|actor_?id|controller_?id|player_?id|pawn_?id|base_?id|vehicle_?id|guild_?id|owner_?id|placeable_?id|actorid|playerid|controllerid|placeableid|ownerid)$|Id$/;
// Ids of game data, not of players or their assets: kept, because readers depend on them (role 100 is the leader).
const KEEP_ID_KEY =
  /(role|currency|faction|category|type|track|map|partition|difficulty|template|inventory|completion|dungeon|item|quality|term|decree|task|tier|slot|position)_?id$/i;
const SECRET_LINE = /(password|token|secret|api_?key)\s*[=\t:]/i;

function redactor() {
  const given = new Map(
    Object.entries(EXAMPLE_IDS)
      .filter(([kind]) => args[kind])
      .map(([kind, example]) => [args[kind], example]),
  );
  const ids = new Map(given);
  const names = new Map();
  const counters = { id: 9000000, player: 0, guild: 0 };
  const fakeId = (value) => {
    const key = String(value);
    if (!ids.has(key)) ids.set(key, String(++counters.id));
    const mapped = ids.get(key);
    return typeof value === 'number' ? Number(mapped) : mapped;
  };
  const fakeName = (key, value) => {
    const kind = /guild/i.test(key) ? 'guild' : 'player';
    const id = `${kind}:${value}`;
    if (!names.has(id)) names.set(id, `${kind === 'guild' ? 'Guild' : 'Player'} ${++counters[kind]}`);
    return names.get(id);
  };
  const walk = (value, key = '') => {
    if (Array.isArray(value)) return value.slice(0, MAX_LIST).map((entry) => walk(entry, key));
    if (value && typeof value === 'object')
      return Object.fromEntries(Object.entries(value).map(([field, entry]) => [field, walk(entry, field)]));
    if (SECRET_KEY.test(key) && value !== null && typeof value !== 'boolean') return '[redacted]';
    if (typeof value === 'string' && SECRET_LINE.test(value))
      return value
        .split('\n')
        .map((line) => (SECRET_LINE.test(line) ? '[redacted]' : line))
        .join('\n');
    if (NAME_KEY.test(key) && typeof value === 'string' && value) return fakeName(key, value);
    if (
      ID_KEY.test(key) &&
      !KEEP_ID_KEY.test(key) &&
      (typeof value === 'number' || typeof value === 'string') &&
      ID.test(String(value))
    )
      return fakeId(value);
    if (typeof value === 'string' && given.has(value)) return given.get(value);
    return value;
  };
  return walk;
}

/**
 * Console paths an example may name: `/api/` followed by plain path segments and `{id}` placeholders. Anything else
 * (an absolute URL, `//host`, `..`, a query) is refused, because the request carries the Console key and must only
 * ever reach the configured Console.
 */
const ROUTE_PATH = /^\/api(?:\/(?:[A-Za-z0-9_-]+|\{id\}))+$/;

/**
 * Fetches one Console reply. The URL is checked after it is built so the key is never sent to another origin, even
 * if an example file was edited to point elsewhere.
 * @param {string} path Path with ids already filled in, starting with `/api/`.
 * @returns {Promise<unknown>} The parsed JSON reply.
 * @throws {Error} For a URL outside the Console, a reply over MAX_BYTES, a non-2xx status or invalid JSON.
 */
async function read(path) {
  const url = new URL(path, origin);
  if (url.origin !== origin.origin || !url.pathname.startsWith('/api/')) throw new Error('route outside the Console');
  const response = await fetch(url, {
    headers: { Accept: 'application/json', Authorization: `Bearer ${API_KEY}` },
    redirect: 'error',
    signal: AbortSignal.timeout(20_000),
  });
  const body = await response.text();
  if (body.length > MAX_BYTES) throw new Error(`reply over ${MAX_BYTES} bytes`);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return JSON.parse(body);
}

let examples;
try {
  examples = examplesFolder(resolve(dirname(fileURLToPath(import.meta.url)), '../..'), args.out);
} catch (error) {
  fail(error instanceof Error ? error.message : 'invalid --out');
}

const only = args.only ? new Set(args.only.split(',').map((name) => name.trim().replace(/\.json$/, ''))) : null;
const today = new Date().toISOString().slice(0, 10);
// One redactor for the whole run, so an id or name maps to the same stand-in in every file.
const redact = redactor();
/** The checked, redacted examples of this run, printed together at the end; this process never writes a file. */
const recordings = [];
for (const file of readdirSync(examples)
  .filter((name) => name.endsWith('.json'))
  .sort()) {
  if (only && !only.has(file.replace(/\.json$/, ''))) continue;
  const path = join(examples, file);
  const example = JSON.parse(readFileSync(path, 'utf8'));
  const [method, named] = String(example.route ?? '').split(' ');
  if (method !== 'GET') {
    console.error(`skip ${file}: ${method} is not recorded`);
    continue;
  }
  // The request path is the listed route, never the text read from the example file: the file only selects which
  // listed route this example records. See console-routes.mjs.
  const template = RECORDABLE_ROUTES.find((route) => route === named);
  if (!template || !ROUTE_PATH.test(template)) {
    console.error(`skip ${file}: route is not in console-routes.mjs`);
    continue;
  }
  const ids = idsFor(`GET ${template}`);
  if (!ids) {
    console.error(`skip ${file}: no id given for ${template}`);
    continue;
  }
  let index = 0;
  const url = template.replace(/\{id\}/g, () => encodeURIComponent(ids[index++]));
  try {
    // Redact first, then check the redacted tree: the check never sees a credential, and what is printed is exactly
    // what passed it.
    const reply = checkedReply(redact(await read(url)));
    recordings.push({
      file,
      example: {
        route: `GET ${template}`,
        source: 'recorded',
        notes: `Recorded ${today}; names, ids and credentials replaced and lists cut to ${MAX_LIST} by record-console-replies.mjs.`,
        reply,
      },
    });
    console.error(`recorded ${file}`);
  } catch (error) {
    // Only the route and a short reason: never the reply, the URL's host or the key.
    console.error(`failed ${file}: ${error instanceof Error ? error.message.slice(0, 120) : 'error'}`);
  }
}
// The recording goes to standard output only. Writing it over the examples is a separate, offline step
// (apply-console-recording.mjs) that has no Console key and no network, and checks everything again first.
process.stdout.write(`${JSON.stringify({ format: RECORDING_FORMAT, examples: recordings })}\n`);
console.error(
  `${recordings.length} example(s) recorded. Save this output to a file, review it, then run: ` +
    'node scripts/maintenance/apply-console-recording.mjs < <file>, and npx vitest run tests/unit/console-replies',
);
