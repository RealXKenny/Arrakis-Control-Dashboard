import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  applyToCatalog,
  applyToRows,
  catalogText,
  englishInRows,
  quote,
  readExport,
} from '../../../scripts/maintenance/translation-suggestions-rules.mjs';

/* #218: `npm run translations:apply` writes accepted suggestions into the phrase catalog. */
const ROWS = `export const PAGE_ROWS = [
  ['Audit log', 'Prüfprotokoll', 'Journal d’audit'],
  [
    "Don't panic",
    'Keine Panik',
    'Pas de panique',
  ],
];
`;
const item = (patch: Record<string, string> = {}) => ({
  id: 'a',
  locale: 'de',
  en: 'Audit log',
  current: 'Prüfprotokoll',
  suggestion: 'Auditprotokoll',
  ...patch,
});
const file = (suggestions: unknown[]) => ({ format: 'arrakis-translation-suggestions', version: 1, suggestions });

describe('translation suggestions apply script', () => {
  it('reads only a valid export and never half-applies a broken one', () => {
    expect(readExport(file([item()]))).toEqual([item()]);
    expect(() => readExport({ format: 'other', version: 1, suggestions: [] })).toThrow('Not a translation');
    expect(() => readExport(file([item({ locale: 'en' })]))).toThrow('Suggestion 1');
    expect(() => readExport(file([item(), item({ suggestion: '' })]))).toThrow('Suggestion 2');
  });

  it('writes German and French into the right column and is idempotent', () => {
    const first = applyToRows(ROWS, [
      item(),
      item({ id: 'b', locale: 'fr', en: "Don't panic", current: 'Pas de panique', suggestion: 'Pas d’affolement' }),
    ]);
    expect([...first.results]).toEqual([
      ['a', 'applied'],
      ['b', 'applied'],
    ]);
    expect(first.source).toContain("['Audit log', 'Auditprotokoll', 'Journal d’audit']");
    expect(first.source).toContain("'Pas d’affolement'");
    const again = applyToRows(first.source, [item()]);
    expect(again.source).toBe(first.source);
    expect(again.results.get('a')).toBe('already');
  });

  it('reports a suggestion whose catalog text changed since, and ignores text the file does not have', () => {
    const result = applyToRows(ROWS, [item({ current: 'Altes Protokoll' }), item({ id: 'c', en: 'Elsewhere' })]);
    expect(result.source).toBe(ROWS);
    expect(result.results.get('a')).toBe('stale');
    expect(result.results.has('c')).toBe(false);
  });

  it('lets the later of two accepted suggestions for one text win', () => {
    const result = applyToRows(ROWS, [item(), item({ id: 'b', current: 'Auditprotokoll', suggestion: 'Prüf-Log' })]);
    expect(result.source).toContain("['Audit log', 'Prüf-Log', 'Journal d’audit']");
    expect(result.results.get('b')).toBe('applied');
  });

  it('quotes like Prettier so formatting leaves the edit alone', () => {
    expect(quote('plain')).toBe("'plain'");
    expect(quote("it's")).toBe('"it\'s"');
    expect(quote('a\\b\nc')).toBe("'a\\\\b\\nc'");
    expect(englishInRows(ROWS)).toEqual(['Audit log', "Don't panic"]);
  });

  it('adds or replaces phrases in a JSON catalog only for known English text', () => {
    const catalog = { messages: {}, navigation: {}, phrases: { 'Audit log': 'Registro' } };
    const english = new Set(['Audit log', 'Bank']);
    const { catalog: next, results } = applyToCatalog(
      catalog,
      [
        item({ locale: 'es', current: 'Registro', suggestion: 'Registro de auditoría' }),
        item({ id: 'b', locale: 'es', en: 'Bank', current: 'Bank', suggestion: 'Banco' }),
        item({ id: 'c', locale: 'es', en: 'Unknown', current: 'Unknown', suggestion: 'Nada' }),
      ],
      english,
    );
    expect(next.phrases).toEqual({ 'Audit log': 'Registro de auditoría', Bank: 'Banco' });
    expect(catalog.phrases).toEqual({ 'Audit log': 'Registro' });
    expect(Object.fromEntries(results)).toEqual({ a: 'applied', b: 'applied', c: 'missing' });
    expect(catalogText(next).endsWith('}\n')).toBe(true);
  });

  it('changes nothing on disk in a dry run', () => {
    const dir = mkdtempSync(join(tmpdir(), 'suggestions-'));
    const path = join(dir, 'export.json');
    writeFileSync(path, JSON.stringify(file([item({ current: 'something else' })])));
    const output = execFileSync('node', ['scripts/maintenance/apply-translation-suggestions.mjs', path, '--dry-run'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    expect(output).toContain('Dry run: 0 applied, 0 already in the catalog, 1 stale, 0 missing.');
  });
});
