import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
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

  /**
   * Staff pages (#140): every page under /mod, /moderation, /admin and /owner, and every feature component they import,
   * must send its headings, buttons, table headers, labels and accessible names through the catalog (`trPhrase(...)`,
   * `<Phrase>`, or the `Notice`/`PageHeader` props, which translate themselves). The check above then requires each of
   * those texts to have a catalog row in every language. Descriptive sentences and texts built from live values are
   * outside this check.
   */
  it('keeps every staff page heading, button and label in the catalog (#140)', () => {
    const listed = new Set([...phraseRows(), ...pageRows()].map(([en]) => en));
    const roots = ['mod', 'moderation', 'admin', 'owner'].flatMap((area) =>
      files(path.resolve('src', 'app', '(workspace)', area)).filter((file) => file.endsWith(`${path.sep}page.tsx`)),
    );
    expect(roots.length).toBeGreaterThanOrEqual(20);
    // Follow relative imports into feature code; shared UI (src/components) and src/lib are checked elsewhere.
    const shared = [path.resolve('src', 'components'), path.resolve('src', 'lib')];
    const seen = new Set<string>();
    const queue = [...roots];
    while (queue.length) {
      const file = queue.pop()!;
      if (seen.has(file)) continue;
      seen.add(file);
      for (const match of readFileSync(file, 'utf8').matchAll(/from '(\.[^']+)'/g)) {
        const base = path.resolve(path.dirname(file), match[1]);
        const next = [`${base}.tsx`, path.join(base, 'index.tsx')].find((candidate) => existsSync(candidate));
        if (next && !shared.some((dir) => next.startsWith(dir + path.sep))) queue.push(next);
      }
    }

    const TEXT_TAGS = /^(?:h[1-6]|Button|button|th|label|summary|caption|legend|option|a|Link|AppLink)$/;
    const ATTRIBUTES = new Set(['title', 'label', 'tier', 'aria-label', 'placeholder', 'caption']);
    const SELF_TRANSLATING = new Set(['Notice', 'PageHeader']);
    // Values that are examples of technical input, the same in every language.
    const TECHNICAL = new Set(['https://', 'auth.login', "e.g. Paul, Muad'Dib or 301914254000000000"]);
    const words = (text: string) => /[A-Za-z]{2}/.test(text) && !TECHNICAL.has(text);
    const problems: string[] = [];
    for (const file of seen) {
      const source = ts.createSourceFile(
        file,
        readFileSync(file, 'utf8'),
        ts.ScriptTarget.Latest,
        true,
        ts.ScriptKind.TSX,
      );
      const where = (node: ts.Node) =>
        `${path.relative('src', file)}:${source.getLineAndCharacterOfPosition(node.getStart()).line + 1}`;
      const visit = (node: ts.Node) => {
        if (ts.isJsxElement(node) && TEXT_TAGS.test(node.openingElement.tagName.getText()))
          for (const child of node.children)
            if (ts.isJsxText(child) && words(child.text.trim()))
              problems.push(`${where(child)} text not in the catalog: ${child.text.trim()}`);
        if (ts.isJsxAttribute(node) && node.initializer && ts.isStringLiteral(node.initializer)) {
          const name = node.name.getText();
          const element = (node.parent.parent as ts.JsxOpeningLikeElement).tagName.getText();
          const text = node.initializer.text;
          if (SELF_TRANSLATING.has(element)) {
            if (['title', 'eyebrow', 'description'].includes(name) && !listed.has(text))
              problems.push(`${where(node)} ${element} ${name} not in the catalog: ${text}`);
          } else if (ATTRIBUTES.has(name) && words(text)) {
            problems.push(`${where(node)} ${name} attribute not translated: ${text}`);
          }
        }
        // Object titles and labels (tool cards, stat tiles, tabs) are either wrapped where they are written or
        // translated where they are rendered; either way they need a catalog row. Page metadata (the browser tab
        // title) is not page text.
        const isMetadata = (n: ts.Node): boolean =>
          ts.isVariableDeclaration(n) ? n.name.getText() === 'metadata' : n.parent ? isMetadata(n.parent) : false;
        if (
          ts.isPropertyAssignment(node) &&
          ['title', 'label'].includes(node.name.getText()) &&
          ts.isStringLiteral(node.initializer) &&
          words(node.initializer.text) &&
          !listed.has(node.initializer.text) &&
          !isMetadata(node)
        )
          problems.push(`${where(node)} ${node.name.getText()} not in the catalog: ${node.initializer.text}`);
        ts.forEachChild(node, visit);
      };
      visit(source);
    }
    expect(problems).toEqual([]);
  });
});
