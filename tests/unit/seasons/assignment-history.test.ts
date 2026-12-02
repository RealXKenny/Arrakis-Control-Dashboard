import { describe, expect, it, vi } from 'vitest';

vi.mock('../../../src/lib/assert-server', () => ({}));
vi.mock('../../../src/features/seasons/server/store', () => ({}));

import content from '../../../src/features/seasons/content/season-2-template.json';
import { definitionSchema } from '../../../src/features/seasons/contracts';
import { automaticProgressTemplate, generateSeason } from '../../../src/features/seasons/generation';
import { buildAssignment } from '../../../src/features/seasons/engine/assignment';
import { kindKey } from '../../../src/features/seasons/engine/kinds';
import { historyFrom } from '../../../src/features/seasons/server/assignment-history';

const settings = { firstNumber: 1, firstStart: '2026-01-01T00:00:00.000Z', timezone: 'UTC' };
const definition = generateSeason(
  automaticProgressTemplate(definitionSchema.parse(content.definition)),
  settings,
  2,
  1,
);
const nodes = Array.from({ length: 40 }, (_, i) => ({ id: `s.${i}`, complete: false, group: 'story' as const }));
const base = {
  definition,
  seasonId: 'season-two',
  owner: 'member',
  baseline: { at: '2026-01-01T00:00:00.000Z', level: 60, xp: '600000', nodes },
};
const counts = (objectives: Record<string, Parameters<typeof kindKey>[0]>) => {
  const out: Record<string, number> = {};
  for (const kind of Object.values(objectives)) out[kindKey(kind)] = (out[kindKey(kind)] ?? 0) + 1;
  return out;
};

describe('season history (#31)', () => {
  it('weights recent seasons more and sizes targets from completion rates', () => {
    const objective = { type: 'game-xp' };
    const history = historyFrom([
      { objectives: { a: objective, b: objective, c: { type: 'levels' } }, completed: new Set(['a', 'b', 'c']) },
      { objectives: { d: objective }, completed: new Set(['d']) },
    ]);
    expect(history.kindCounts).toEqual({ 'game-xp': 2.5, levels: 1 });
    expect(history.targetScale).toBe(1.15);
    expect(
      historyFrom([{ objectives: { a: objective, b: objective, c: objective }, completed: new Set() }]).targetScale,
    ).toBe(0.85);
    expect(historyFrom([{ objectives: { a: objective }, completed: new Set() }]).targetScale).toBe(1);
    expect(historyFrom([])).toEqual({ kindCounts: {}, targetScale: 1 });
  });

  it('assigns fewer of the kinds the member got last season and stays deterministic', () => {
    const plain = buildAssignment(base);
    const before = counts(plain.objectives);
    const [top] = Object.entries(before).sort((a, b) => b[1] - a[1]);
    const history = { kindCounts: { [top[0]]: 1 } };
    const varied = buildAssignment({ ...base, history });
    expect(buildAssignment({ ...base, history })).toEqual(varied);
    expect(counts(varied.objectives)[top[0]] ?? 0).toBeLessThan(top[1]);
    // Without history the plan is unchanged from before this feature.
    expect(buildAssignment({ ...base, history: {} })).toEqual(plain);
  });

  it('nudges targets up for members who finished most objectives and down for those who did not', () => {
    const total = (scale: number) =>
      Object.values(buildAssignment({ ...base, history: { targetScale: scale } }).objectives)
        .filter((kind) => kind.type === 'game-xp')
        .reduce((sum, kind) => sum + kind.target, 0);
    expect(total(1.15)).toBeGreaterThan(total(1));
    expect(total(0.85)).toBeLessThan(total(1));
  });
});
