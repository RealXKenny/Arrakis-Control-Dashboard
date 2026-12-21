import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

/**
 * Guards the Portal's first-load JavaScript (#137).
 *
 * Next.js ships every module a `'use client'` component reaches through static imports in the
 * page's first load. These tests walk that graph from the root layout and the Portal page the way
 * the bundler does (static, non-type imports only; `import()` and `next/dynamic` start a separate
 * chunk) and fail when a heavy module that is only needed later creeps back in.
 */
const src = path.resolve('src');
const rel = (file: string) => path.relative(src, file).replaceAll('\\', '/');

function staticRuntimeImports(file: string): string[] {
  const source = ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
  const specs: string[] = [];
  for (const node of source.statements) {
    if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
      const clause = node.importClause;
      const typeOnly =
        clause &&
        (clause.isTypeOnly ||
          (!clause.name &&
            clause.namedBindings &&
            ts.isNamedImports(clause.namedBindings) &&
            clause.namedBindings.elements.length > 0 &&
            clause.namedBindings.elements.every((element) => element.isTypeOnly)));
      if (!typeOnly) specs.push(node.moduleSpecifier.text);
    } else if (ts.isExportDeclaration(node) && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) {
      const typeOnly =
        node.isTypeOnly ||
        (node.exportClause &&
          ts.isNamedExports(node.exportClause) &&
          node.exportClause.elements.length > 0 &&
          node.exportClause.elements.every((element) => element.isTypeOnly));
      if (!typeOnly) specs.push(node.moduleSpecifier.text);
    }
  }
  return specs;
}

function resolveLocal(from: string, spec: string): string | null {
  if (!spec.startsWith('.')) return null;
  const base = path.resolve(path.dirname(from), spec);
  for (const candidate of [
    `${base}.ts`,
    `${base}.tsx`,
    path.join(base, 'index.ts'),
    path.join(base, 'index.tsx'),
    base,
  ])
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) return candidate;
  return null;
}

const directive = (file: string) => {
  const text = fs.readFileSync(file, 'utf8');
  let i = 0;

  while (i < text.length) {
    // Skip leading whitespace.
    while (i < text.length && /\s/.test(text[i]!)) i++;

    // Skip line comments.
    if (text.startsWith('//', i)) {
      const nl = text.indexOf('\n', i + 2);
      i = nl === -1 ? text.length : nl + 1;
      continue;
    }

    // Skip block comments.
    if (text.startsWith('/*', i)) {
      const end = text.indexOf('*/', i + 2);
      if (end === -1) return undefined;
      i = end + 2;
      continue;
    }

    break;
  }

  if (text.startsWith("'use client'", i) || text.startsWith('"use client"', i)) return 'client';
  if (text.startsWith("'use server'", i) || text.startsWith('"use server"', i)) return 'server';
  return undefined;
};

/** Every module and bare package the browser loads up front for the given server entry files. */
function firstLoadClientGraph(entries: string[]) {
  const boundaries = new Set<string>();
  const serverSeen = new Set<string>();
  const queue = entries.map((entry) => path.join(src, entry));
  while (queue.length) {
    const file = queue.shift()!;
    if (serverSeen.has(file)) continue;
    serverSeen.add(file);
    const kind = directive(file);
    if (kind === 'client') {
      boundaries.add(file);
      continue;
    }
    if (kind === 'server') continue; // Server actions are referenced by id, never bundled.
    for (const spec of staticRuntimeImports(file)) {
      const next = resolveLocal(file, spec);
      if (next) queue.push(next);
    }
  }
  const modules = new Map<string, string | null>(); // file -> importer, for readable failures
  const packages = new Map<string, string>();
  const pending = [...boundaries];
  boundaries.forEach((file) => modules.set(file, null));
  while (pending.length) {
    const file = pending.shift()!;
    if (directive(file) === 'server') continue;
    for (const spec of staticRuntimeImports(file)) {
      const next = resolveLocal(file, spec);
      if (next) {
        if (!modules.has(next)) {
          modules.set(next, file);
          pending.push(next);
        }
      } else if (!spec.startsWith('.')) packages.set(spec, file);
    }
  }
  const chain = (file: string) => {
    const steps: string[] = [];
    for (let at: string | null | undefined = file; at; at = modules.get(at)) steps.unshift(rel(at));
    return steps.join(' -> ');
  };
  return { modules, packages, chain };
}

const portal = ['app/layout.tsx', 'app/(workspace)/layout.tsx', 'features/portal/components/portal-page.tsx'];

describe('Portal first-load JavaScript (#137)', () => {
  const graph = firstLoadClientGraph(portal);

  it('does not ship zod: schemas load with the save or request that needs them', () => {
    const offenders = [...graph.packages].filter(([spec]) => spec === 'zod' || spec.startsWith('zod/'));
    expect(offenders.map(([, file]) => graph.chain(file))).toEqual([]);
  });

  it.each([
    ['the command palette', 'features/commands/components/command-palette.tsx'],
    ['the audio engine', 'lib/audio/manager.ts'],
    ['the Server rhythm heatmap', 'features/portal/components/activity-heatmap.tsx'],
    ['the theme panel', 'features/appearance/components/theme-panel.tsx'],
  ])('loads %s on demand', (_name, target) => {
    const file = path.join(src, target);
    expect(graph.modules.has(file) ? graph.chain(file) : null).toBeNull();
  });

  it('still reaches the lazy loaders, so this test is walking the real graph', () => {
    for (const target of [
      'features/commands/components/command-navigation.tsx',
      'components/ui/audio-controls.tsx',
      'features/portal/components/lazy-activity-heatmap.tsx',
      'features/portal/components/portal-widgets.tsx',
    ])
      expect(graph.modules.has(path.join(src, target)), target).toBe(true);
  });
});
