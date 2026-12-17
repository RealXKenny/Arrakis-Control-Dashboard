import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Example Console API replies (#141), one per route the dashboard reads, in `tests/fixtures/console/*.json`.
 *
 * Each file is `{ route, source, notes?, reply }`. `route` is the method and the path template, with `{id}` for every
 * path parameter (`GET /api/players/{id}/bases`). `source` says where the reply came from: `recorded` (captured from a
 * live Console with `scripts/record-console-replies.mjs`), `operator` (sent by the server operator) or `documented`
 * (written from the Console API reference and the dashboard's readers, until a recording replaces it).
 *
 * `consoleReplay()` is a stand-in for `DuneConsoleClient.request` that answers every read with its route's example, so
 * a test can run a real reader end to end. It throws for a route without an example, so a reader that starts reading
 * a new route fails until that route has one.
 */
export interface ConsoleExample {
  file: string;
  route: string;
  source: 'recorded' | 'operator' | 'documented';
  notes?: string;
  reply: unknown;
}

export const CONSOLE_FIXTURES = join(process.cwd(), 'tests/fixtures/console');

export function consoleExamples(): ConsoleExample[] {
  return readdirSync(CONSOLE_FIXTURES)
    .filter((name) => name.endsWith('.json'))
    .sort()
    .map((file) => ({
      file,
      ...(JSON.parse(readFileSync(join(CONSOLE_FIXTURES, file), 'utf8')) as Omit<ConsoleExample, 'file'>),
    }));
}

/** `/api/players/101/bases?access=owner` → `/api/players/{id}/bases` when that template is known. */
export function routeTemplate(method: string, path: string, templates: readonly string[]): string | null {
  const clean = path.split('?')[0]!.replace(/\/+$/, '') || '/';
  const exact = `${method} ${clean}`;
  if (templates.includes(exact)) return exact;
  const parts = clean.split('/');
  // Literal routes win over templates (`/api/players/combat` is not `/api/players/{id}`).
  for (const template of templates) {
    const [templateMethod, templatePath] = template.split(' ') as [string, string];
    if (templateMethod !== method) continue;
    const wanted = templatePath.split('/');
    if (wanted.length === parts.length && wanted.every((part, index) => part === '{id}' || part === parts[index]))
      return template;
  }
  return null;
}

export interface ReplayCall {
  method: string;
  path: string;
  route: string;
  options?: unknown;
}

/** A Console client that answers reads from the examples. `calls` records which routes a reader used. */
export function consoleReplay(examples: readonly ConsoleExample[] = consoleExamples()) {
  const byRoute = new Map(examples.map((example) => [example.route, example.reply]));
  const templates = [...byRoute.keys()];
  const calls: ReplayCall[] = [];
  return {
    calls,
    async request(method: string, path: string, options?: unknown): Promise<unknown> {
      const route = routeTemplate(method, path, templates);
      if (!route) throw new Error(`No Console example for ${method} ${path}`);
      calls.push({ method, path, route, options });
      return structuredClone(byRoute.get(route));
    },
  };
}
