import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { CAPABILITIES, FEATURED, FINAL, HERO, OPERATOR, PILLARS } from '../../../src/features/landing/content';
import { pageRows, phraseDictionary, phraseRows, translatePhrase } from '../../../src/lib/i18n/phrases';

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    return statSync(full).isDirectory() ? files(full) : full.endsWith('.tsx') ? [full] : [];
  });
}

describe('page text catalog', () => {
  it('has one row per English text and a translation in every language', () => {
    const rows = phraseRows();
    expect(new Set(rows.map(([en]) => en)).size).toBe(rows.length);
    for (const [en, de, fr] of rows) {
      expect(en.trim()).not.toBe('');
      expect(de.trim()).not.toBe('');
      expect(fr.trim()).not.toBe('');
    }
    expect(translatePhrase('de', 'Vehicles')).toBe('Fahrzeuge');
    expect(translatePhrase('fr', 'Not in the catalog')).toBe('Not in the catalog');
    expect(translatePhrase('en', 'Vehicles')).toBe('Vehicles');
  });

  it('translates every landing page text', () => {
    const texts = [
      HERO.eyebrow,
      HERO.lead,
      HERO.body,
      HERO.body.replace('Sign in with Discord to', 'Use your dashboard to'),
      ...PILLARS.flatMap((pillar) => [pillar.title, pillar.text]),
      ...FEATURED.flatMap((feature) => [
        feature.eyebrow,
        feature.title,
        feature.summary,
        feature.linkLabel,
        ...feature.points,
      ]),
      ...CAPABILITIES.flatMap((capability) => [
        capability.title,
        capability.summary,
        capability.note ?? 'Release notes',
      ]),
      OPERATOR.eyebrow,
      OPERATOR.title,
      OPERATOR.summary,
      ...OPERATOR.points,
      ...Object.values(FINAL).flatMap((final) => [final.eyebrow, final.title, final.text]),
    ];
    expect(texts.filter((text) => translatePhrase('de', text) === text)).toEqual([]);
    expect(texts.filter((text) => translatePhrase('fr', text) === text && text !== 'Portal')).toEqual([]);
  });

  it('translates every fixed page header', () => {
    const missing: string[] = [];
    for (const file of files(path.resolve('src'))) {
      const source = readFileSync(file, 'utf8');
      for (const header of source.matchAll(/<PageHeader([^>]*?)\/?>/gs))
        for (const attribute of header[1].matchAll(
          /(?:eyebrow|title|description)=(?:"([^"]*)"|\{\s*'([^']*)'\s*\})/g,
        )) {
          const text = attribute[1] ?? attribute[2];
          if (text !== 'Arrakis' && translatePhrase('de', text) === text && translatePhrase('fr', text) === text)
            missing.push(`${path.relative('src', file)}: ${text}`);
        }
    }
    expect(missing).toEqual([]);
  });

  it('keeps the feature page catalog unique and fully translated', () => {
    const rows = pageRows();
    const seen = new Set(phraseRows().map(([en]) => en));
    for (const [en, de, fr] of rows) {
      expect(seen.has(en), en).toBe(false);
      seen.add(en);
      expect(de.trim(), en).not.toBe('');
      expect(fr.trim(), en).not.toBe('');
    }
    expect(translatePhrase('de', 'Add vehicle')).toBe('Fahrzeug hinzufügen');
    expect(translatePhrase('fr', 'Add vehicle')).toBe('Ajouter un véhicule');
  });

  it('sends only the reader’s language to the browser, and nothing for English', () => {
    expect(phraseDictionary('en')).toEqual({});
    const de = phraseDictionary('de');
    expect(de['Add vehicle']).toBe('Fahrzeug hinzufügen');
    expect(Object.values(de)).not.toContain('Ajouter un véhicule');
  });

  it('translates every page text that goes through the catalog', () => {
    const listed = new Set([...phraseRows(), ...pageRows()].map(([en]) => en));
    const missing: string[] = [];
    for (const file of files(path.resolve('src'))) {
      const source = readFileSync(file, 'utf8');
      const texts = [
        ...source.matchAll(/<Phrase>\{("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')\}<\/Phrase>/g),
        ...source.matchAll(/\btr(?:Phrase)?\(("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')\)/g),
      ].map((match) =>
        match[1].startsWith('"')
          ? (JSON.parse(match[1]) as string)
          : match[1].slice(1, -1).replace(/\\'/g, "'").replace(/\\n/g, '\n'),
      );
      for (const text of texts) if (!listed.has(text)) missing.push(`${path.relative('src', file)}: ${text}`);
    }
    expect(missing).toEqual([]);
  });
});
