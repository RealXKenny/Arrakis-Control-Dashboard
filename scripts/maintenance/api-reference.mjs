// Lists every API route and its methods from the source, so the list in docs/api/routes.md cannot drift (#217).
//   node scripts/maintenance/api-reference.mjs          rewrite the page
//   node scripts/maintenance/api-reference.mjs --check  fail when the page is out of date
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const METHODS = 'GET|POST|PUT|PATCH|DELETE';

function files(dir) {
  return readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap((entry) => {
    const next = `${dir}/${entry.name}`;
    return entry.isDirectory() ? files(next) : /\.tsx?$/.test(entry.name) ? [next] : [];
  });
}

function appRoutes() {
  return files('src/app')
    .filter((file) => /\/route\.tsx?$/.test(file))
    .flatMap((file) => {
      const source = readFileSync(path.join(root, file), 'utf8');
      const methods = [
        ...source.matchAll(new RegExp(`^export (?:const|async function|function) (${METHODS})\\b`, 'gm')),
      ].map((match) => match[1]);
      const url = file
        .replace(/^src\/app/, '')
        .replace(/\/route\.tsx?$/, '')
        .replace(/\/\([^)]+\)/g, '');
      return methods.length ? [{ url: url || '/', methods, file }] : [];
    });
}

function pageRoutes() {
  return files('src/pages/api').map((file) => {
    const source = readFileSync(path.join(root, file), 'utf8');
    const methods = [...new Set([...source.matchAll(new RegExp(`'(${METHODS})'`, 'g'))].map((match) => match[1]))];
    const url = file
      .replace(/^src\/pages/, '')
      .replace(/\.tsx?$/, '')
      .replace(/\/index$/, '');
    return { url, methods, file };
  });
}

/** A Markdown table padded the way Prettier pads it, so the generated page also passes the formatting check. */
function table([head, ...body]) {
  const widths = head.map((_, i) => Math.max(3, ...[head, ...body].map((row) => row[i].length)));
  const line = (cells) => `| ${cells.map((cell, i) => cell.padEnd(widths[i])).join(' | ')} |`;
  return [line(head), line(widths.map((width) => '-'.repeat(width))), ...body.map(line)].join('\n');
}

export function apiReference() {
  const rows = [...appRoutes(), ...pageRoutes()].sort((a, b) => a.url.localeCompare(b.url, 'en'));
  return `# API routes

Every route the dashboard serves, generated from the source by \`node scripts/maintenance/api-reference.mjs\`. Do not
edit this page by hand. What each route takes and returns is in the other pages of this folder.

${table([
  ['Route', 'Methods', 'Source'],
  ...rows.map((row) => [`\`${row.url}\``, row.methods.join(', ') || 'see source', `\`${row.file}\``]),
])}
`;
}

const page = path.join(root, 'docs/api/routes.md');
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const text = apiReference();
  if (process.argv.includes('--check')) {
    if (readFileSync(page, 'utf8').replace(/\r\n/g, '\n') !== text) {
      console.error('docs/api/routes.md is out of date: run node scripts/maintenance/api-reference.mjs');
      process.exit(1);
    }
  } else {
    writeFileSync(page, text);
  }
}
