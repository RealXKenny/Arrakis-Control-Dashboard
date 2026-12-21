import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';
import { consoleExamples, routeTemplate } from '../../helpers/console-replies';

/**
 * Keeps the Console examples (#141) in step with the code: every Console read in `src/` has an example, and every
 * example is still read somewhere. Writes (add-currency, give-item, imports, inventory edits, update hooks) are not
 * readings and have no examples; the realtime stream is server-sent events, not one JSON reply.
 */
const SRC = join(process.cwd(), 'src');

function sources(dir = SRC): Array<{ file: string; text: string }> {
  // Directory entries carry their type, so each file is read once without a separate stat call.
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sources(path);
    return entry.isFile() && /\.(ts|tsx)$/.test(entry.name)
      ? [{ file: relative(SRC, path).replaceAll('\\', '/'), text: readFileSync(path, 'utf8') }]
      : [];
  });
}

/** `/api/players/${encodeURIComponent(id)}/bases?access=owner` → `/api/players/{id}/bases`. */
const normalize = (path: string) =>
  path
    .split('?')[0]!
    .replace(/\$\{[^}]*\}/g, '{id}')
    .replace(/\/+$/, '');

/**
 * Reads whose path is built from a variable segment, with the routes each one stands for. Every listed route must
 * have an example, and its last segment must appear as a quoted literal in `file`, so a new section name added to
 * one of these lists without an example fails here.
 */
const DYNAMIC: Record<string, { file: string; routes: string[] }[]> = {
  'GET /api/players/{id}/{id}': [
    {
      file: 'features/player/server/handler.ts',
      routes: [
        'currency',
        'solaris-coin',
        'factions',
        'intel',
        'specs',
        'progression',
        'vitals',
        'processed-ice',
        'bases',
        'vehicles',
        'inventory',
        'journey',
        'customizations',
        'research-items',
      ].map((section) => `GET /api/players/{id}/${section}`),
    },
    {
      file: 'features/seasons/server/observations.ts',
      routes: ['GET /api/players/{id}/progression', 'GET /api/players/{id}/journey'],
    },
    {
      file: 'features/solaris/server/leaderboard.ts',
      routes: ['GET /api/players/{id}/currency', 'GET /api/players/{id}/solaris-coin'],
    },
    {
      file: 'features/player/server/item-finder.ts',
      routes: ['GET /api/players/{id}/bases', 'GET /api/players/{id}/vehicles'],
    },
    {
      file: 'features/commands/server/lookup.ts',
      routes: ['GET /api/players/{id}/bases', 'GET /api/players/{id}/vehicles'],
    },
  ],
  'GET /api/{id}/{id}/permissions': [
    {
      file: 'features/player/server/item-finder.ts',
      routes: ['GET /api/bases/{id}/permissions', 'GET /api/vehicles/{id}/permissions'],
    },
    {
      file: 'features/commands/server/lookup.ts',
      routes: ['GET /api/bases/{id}/permissions', 'GET /api/vehicles/{id}/permissions'],
    },
  ],
  // holdings/server/leaderboard.ts: `${path}/bases` with path = `/api/players/${id}`.
  'GET {id}/bases': [{ file: 'features/holdings/server/leaderboard.ts', routes: ['GET /api/players/{id}/bases'] }],
  'GET {id}/processed-ice': [
    { file: 'features/holdings/server/leaderboard.ts', routes: ['GET /api/players/{id}/processed-ice'] },
  ],
};

/** Every `client.request('GET', <literal>)` and the adapter read, normalized to a route template. */
function literalReads(files: ReturnType<typeof sources>) {
  const reads = new Map<string, Set<string>>();
  // `read(path)` is the GET helper of the item finder, fleet, lookup and base-access readers.
  const call = /(?:\.request\(\s*'(GET)',|\bread\()\s*([`'])((?:\/api\/|\$\{)[^`']*)\2/g;
  const adapter = /discordAdapterRequest\(\s*([`'])([^`']*)\1/g;
  for (const { file, text } of files) {
    const found = [
      ...[...text.matchAll(call)].map((match) => `GET ${normalize(match[3]!)}`),
      ...[...text.matchAll(adapter)].map((match) => `POST ${normalize(match[2]!)}`),
    ];
    for (const route of found) reads.set(route, (reads.get(route) ?? new Set()).add(file));
  }
  return reads;
}

describe('Console example coverage (#141)', () => {
  const examples = consoleExamples();
  const templates = examples.map((example) => example.route);
  const files = sources();

  it('every example is well formed and unique', () => {
    for (const example of examples) {
      expect(example.route, example.file).toMatch(/^(GET|POST) \/api\/[a-z0-9/{}-]+$/);
      expect(['recorded', 'operator', 'documented'], example.file).toContain(example.source);
      expect(example.reply, example.file).toEqual(expect.any(Object));
    }
    expect(new Set(templates).size).toBe(templates.length);
  });

  it('every literal Console read in src has an example', () => {
    const missing: string[] = [];
    for (const [route, readers] of literalReads(files)) {
      const dynamic = DYNAMIC[route];
      if (dynamic) {
        // A new file that reads a variable path has to say which routes it reads (see DYNAMIC).
        const listed = new Set(dynamic.map((entry) => entry.file));
        for (const reader of readers) if (!listed.has(reader)) missing.push(`${route} (${reader}, not in DYNAMIC)`);
        continue;
      }
      const [method, path] = route.split(' ') as [string, string];
      if (!routeTemplate(method, path.replace(/\{id\}/g, '1'), templates))
        missing.push(`${route} (${[...readers].join(', ')})`);
    }
    expect(missing).toEqual([]);
  });

  it('every dynamic read expands to routes with examples', () => {
    const reads = literalReads(files);
    for (const [route, entries] of Object.entries(DYNAMIC)) {
      // A pattern no file uses any more must leave this table too.
      expect(reads.has(route), route).toBe(true);
      for (const entry of entries) {
        const text = files.find((file) => file.file === entry.file)?.text ?? '';
        expect(text, entry.file).not.toBe('');
        for (const target of entry.routes) {
          expect(templates, `${target} (${entry.file})`).toContain(target);
          const last = target.split('/').pop()!;
          expect(text, `${entry.file} reads ${target}`).toMatch(new RegExp(`['\`/]${last}['\`]`));
        }
      }
    }
  });

  it('every example is still read by the dashboard', () => {
    const expanded = new Set(Object.values(DYNAMIC).flatMap((entries) => entries.flatMap((entry) => entry.routes)));
    const literals = new Set(
      files.flatMap(({ text }) =>
        // `'/api/guilds/' + id + '/members'` leaves `/api/guilds/` behind, so a bare prefix counts too.
        [...text.matchAll(/([`'])(\/api\/[^`'\s]*)\1/g)].map((match) => normalize(match[2]!)),
      ),
    );
    const unused = examples
      .filter((example) => !expanded.has(example.route))
      .filter((example) => {
        const path = example.route.split(' ')[1]!;
        // `/api/base-backups/0/export` in the key check is the same route as `/api/base-backups/{id}/export`.
        const pattern = new RegExp(
          `^${path.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\\?\{id\\?\}/g, '(\\{id\\}|\\d+)')}$`,
        );
        return ![...literals].some((literal) => pattern.test(literal) || pattern.test(literal.replace(/\/$/, '')));
      })
      .map((example) => `${example.route} (${example.file})`);
    expect(unused).toEqual([]);
  });
});
