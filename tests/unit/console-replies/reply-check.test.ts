import { mkdtempSync, mkdirSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import {
  applyRecording,
  checkedReply,
  examplesFolder,
  exampleFileText,
  MAX_DEPTH,
  MAX_FILE,
  MAX_RECORDING,
  MAX_STRING,
  RECORDING_FORMAT,
} from '../../../scripts/maintenance/console-reply-check.mjs';
import { consoleExamples } from '../../helpers/console-replies';

/**
 * The Console reply recorder writes network data into committed examples (#141), which CodeQL reports as "Network
 * data written to file". These tests pin the checks it applies before writing.
 */
describe('Console reply check', () => {
  it('accepts every committed example reply', () => {
    for (const example of consoleExamples()) expect(() => checkedReply(example.reply)).not.toThrow();
  });

  it('accepts plain objects and lists and returns the same value', () => {
    const reply = { players: [{ actor_id: 101, name: 'Player 1', online: true, note: 'line\nnext\ttab' }], total: 1 };
    expect(checkedReply(reply)).toBe(reply);
    expect(checkedReply([])).toEqual([]);
  });

  it('refuses a reply that is not an object or list', () => {
    for (const value of [null, 'text', 12, true]) expect(() => checkedReply(value)).toThrow('not a JSON object');
  });

  it('refuses control characters, long strings and odd numbers', () => {
    expect(() => checkedReply({ name: 'a\u001b[31m' })).toThrow('control characters');
    expect(() => checkedReply({ name: 'x'.repeat(MAX_STRING + 1) })).toThrow('string over');
    expect(() => checkedReply({ value: Number.POSITIVE_INFINITY })).toThrow('not finite');
  });

  it('refuses prototype and unexpected field names', () => {
    expect(() => checkedReply(JSON.parse('{"__proto__":{"polluted":true}}'))).toThrow('field name');
    expect(() => checkedReply({ constructor: 1 })).toThrow('field name');
    expect(() => checkedReply({ 'bad/key': 1 })).toThrow('field name');
    expect(() => checkedReply({ ['k'.repeat(101)]: 1 })).toThrow('field name');
  });

  it('refuses deep nesting and values that are not JSON', () => {
    let deep: unknown = 1;
    for (let level = 0; level <= MAX_DEPTH; level++) deep = [deep];
    expect(() => checkedReply(deep)).toThrow('nests deeper');
    expect(() => checkedReply({ when: new Date(0) })).toThrow('not JSON');
    expect(() => checkedReply({ fn: () => 1 })).toThrow('not JSON');
  });

  it('formats an example and refuses one over the file limit', () => {
    expect(exampleFileText({ route: 'GET /api/bases', reply: [] })).toBe(
      '{\n  "route": "GET /api/bases",\n  "reply": []\n}\n',
    );
    expect(() => exampleFileText({ reply: ['x'.repeat(MAX_FILE)] })).toThrow('example over');
  });
});

describe('Console reply recorder output folder', () => {
  const root = mkdtempSync(join(tmpdir(), 'console-out-'));
  const examples = join(root, 'tests/fixtures/console');
  mkdirSync(join(examples, 'nested'), { recursive: true });
  mkdirSync(join(root, 'elsewhere'));
  mkdirSync(join(root, 'tests/fixtures/console-other'));
  // A junction needs no special rights on Windows; the type is ignored elsewhere.
  symlinkSync(join(root, 'elsewhere'), join(examples, 'link-out'), 'junction');
  afterAll(() => rmSync(root, { recursive: true, force: true }));

  it('allows the examples folder and folders inside it', () => {
    expect(examplesFolder(root, examples)).toBe(resolve(examples));
    expect(examplesFolder(root, join(examples, 'nested'))).toBe(join(resolve(examples), 'nested'));
  });

  it('refuses folders outside it, including look-alikes and links leading out', () => {
    expect(() => examplesFolder(root, join(root, 'elsewhere'))).toThrow('--out must be');
    expect(() => examplesFolder(root, join(root, 'tests/fixtures/console-other'))).toThrow('--out must be');
    expect(() => examplesFolder(root, join(examples, '..'))).toThrow('--out must be');
    expect(() => examplesFolder(root, join(examples, 'link-out'))).toThrow('--out must be');
    expect(() => examplesFolder(root, join(root, 'missing'))).toThrow();
  });
});

describe('Applying a Console recording', () => {
  const root = mkdtempSync(join(tmpdir(), 'console-apply-'));
  const examples = join(root, 'tests/fixtures/console');
  mkdirSync(examples, { recursive: true });
  const original = { route: 'GET /api/bases', source: 'documented', reply: { rows: [] } };
  const reset = () => {
    writeFileSync(join(examples, 'bases.json'), `${JSON.stringify(original, null, 2)}\n`);
    writeFileSync(
      join(examples, 'bases-water.json'),
      `${JSON.stringify({ ...original, route: 'GET /api/bases/{id}/water' }, null, 2)}\n`,
    );
  };
  afterAll(() => rmSync(root, { recursive: true, force: true }));
  const entry = (file: string, route: string, reply: unknown = { rows: [{ base_id: 7001 }] }) => ({
    file,
    example: { route, source: 'recorded', notes: 'Recorded 2026-12-17.', reply },
  });
  const recording = (...examplesList: unknown[]) =>
    JSON.stringify({ format: RECORDING_FORMAT, examples: examplesList });
  const read = (file: string) => JSON.parse(readFileSync(join(examples, file), 'utf8'));

  it('writes checked entries over their existing examples', () => {
    reset();
    const written = applyRecording(root, examples, recording(entry('bases.json', 'GET /api/bases')));
    expect(written).toEqual(['bases.json']);
    expect(read('bases.json')).toMatchObject({ source: 'recorded', reply: { rows: [{ base_id: 7001 }] } });
    expect(readdirSync(examples).filter((file) => file.endsWith('.recording'))).toEqual([]);
  });

  it('writes nothing when any entry fails', () => {
    reset();
    const bad = [
      recording(
        entry('bases.json', 'GET /api/bases'),
        entry('bases-water.json', 'GET /api/bases/{id}/water', { x: 'a\u0007' }),
      ),
      recording(entry('bases.json', 'GET /api/bases/{id}/water')),
      recording(entry('bases.json', 'GET /api/not-listed')),
      recording(entry('../bases.json', 'GET /api/bases')),
      recording(entry('missing.json', 'GET /api/bases')),
      recording(entry('bases.json', 'GET /api/bases'), entry('bases.json', 'GET /api/bases')),
      recording({ file: 'bases.json', example: { ...entry('bases.json', 'GET /api/bases').example, extra: 1 } }),
      JSON.stringify({ format: 'other', examples: [] }),
      'not json',
    ];
    for (const text of bad) expect(() => applyRecording(root, examples, text)).toThrow();
    expect(read('bases.json')).toEqual(original);
  });

  it('refuses a folder outside the examples and an oversized recording', () => {
    reset();
    expect(() => applyRecording(root, root, recording())).toThrow('--out must be');
    expect(() => applyRecording(root, examples, ' '.repeat(MAX_RECORDING + 1))).toThrow('recording over');
  });
});
