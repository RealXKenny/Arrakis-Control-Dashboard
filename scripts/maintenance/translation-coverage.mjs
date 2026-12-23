// Lists page text written straight into JSX, which no language can translate (#286). Text inside <Phrase> goes
// through the catalog and is checked by tests/unit/i18n/phrases.test.ts. A report, not a gate: names, units and
// examples can be fine as they are.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';

/** Elements whose text is code or already handled. */
const SKIPPED = new Set(['Phrase', 'code', 'pre', 'kbd', 'style', 'script']);

export function untranslated(source, file = 'page.tsx') {
  const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const found = [];
  const visit = (node) => {
    if (ts.isJsxElement(node) && SKIPPED.has(node.openingElement.tagName.getText(tree))) return;
    if (ts.isJsxText(node)) {
      const text = node.text
        .replace(/&[a-z]+;/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (/\p{L}{2,}/u.test(text))
        found.push({ line: tree.getLineAndCharacterOfPosition(node.getStart(tree)).line + 1, text });
    }
    ts.forEachChild(node, visit);
  };
  visit(tree);
  return found;
}

function files(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return files(full);
    return name.endsWith('.tsx') ? [full] : [];
  });
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  let total = 0;
  for (const file of files('src')) {
    for (const entry of untranslated(readFileSync(file, 'utf8'), file)) {
      total += 1;
      console.log(`${file.replaceAll('\\', '/')}:${entry.line}  ${entry.text}`);
    }
  }
  console.log(`\n${total} texts are not wrapped for translation.`);
}
