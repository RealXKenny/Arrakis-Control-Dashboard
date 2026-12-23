// Gives every entry in roadmap.json that has no id a new random one (eight hexadecimal characters). Existing ids are
// never changed. Run after adding entries: node scripts/maintenance/roadmap-ids.mjs
import { randomBytes } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const path = new URL('../../src/features/roadmap/roadmap.json', import.meta.url);
const file = JSON.parse(readFileSync(path, 'utf8'));
const used = new Set(file.entries.flatMap((entry) => (entry.id ? [entry.id] : [])));
let added = 0;
file.entries = file.entries.map((entry) => {
  if (entry.id) return entry;
  let id;
  do id = randomBytes(4).toString('hex');
  while (used.has(id));
  used.add(id);
  added++;
  return { id, ...entry };
});
writeFileSync(path, `${JSON.stringify(file, null, 2)}\n`);
console.log(`Added ${added} ids; ${used.size} entries have one.`);
