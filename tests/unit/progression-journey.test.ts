import { describe, expect, it, vi } from 'vitest';

vi.mock('../../src/lib/assert-server', () => ({}));

import { journeyProgress } from '../../src/features/progression/reading';

describe('journey progress (#146)', () => {
  it('counts done and total per group', () => {
    const progress = journeyProgress([
      { id: 'a', group: 'contract', complete: true },
      { id: 'b', group: 'contract', complete: false },
    ]);
    expect(progress.find((entry) => entry.group === 'contract')).toEqual({ group: 'contract', done: 1, total: 2 });
    expect(progress.find((entry) => entry.group === 'story')).toEqual({ group: 'story', done: 0, total: 0 });
  });
});
