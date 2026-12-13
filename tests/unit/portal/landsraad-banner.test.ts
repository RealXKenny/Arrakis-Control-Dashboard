import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { LandsraadPanel } from '../../../src/features/portal/components/landsraad-panel';
import type { WorldReading } from '../../../src/features/portal/world';

function world(atreides: number, harkonnen: number): WorldReading {
  return {
    observedAt: '2026-12-12T18:00:00.000Z',
    map: 'HaggaBasin',
    spice: null,
    nextCycleAt: null,
    market: null,
    council: {
      term: '17',
      startsAt: null,
      endsAt: null,
      decided: atreides + harkonnen,
      total: 20,
      atreides,
      harkonnen,
      reigning: null,
      activeDecree: null,
      electedDecree: null,
    },
  } as unknown as WorldReading;
}

const render = (atreides: number, harkonnen: number) =>
  renderToStaticMarkup(createElement(LandsraadPanel, { world: world(atreides, harkonnen) }));

describe('Landsraad winner banner', () => {
  it('names the house with the most houses won, and changes hands with the reading', () => {
    expect(render(20, 0)).toContain('data-landsraad-leader="atreides"');
    expect(render(20, 0)).toContain('House Atreides is winning');
    expect(render(7, 9)).toContain('data-landsraad-leader="harkonnen"');
    expect(render(7, 9)).toContain('House Harkonnen is winning');
  });

  it('calls a tie and stays hidden before any house is won', () => {
    expect(render(4, 4)).toContain('The houses are tied');
    expect(render(0, 0)).not.toContain('data-landsraad-leader');
  });
});
