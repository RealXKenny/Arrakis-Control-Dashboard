import { describe, expect, it } from 'vitest';
import { mostWanted } from '../../../src/features/market/most-wanted';

const spice = { templateId: 'SpiceMelange', name: 'Spice Melange' };
const water = { templateId: 'Water', name: 'Water' };

describe('most wanted items (#296)', () => {
  it('counts each member once and hides items fewer than three members watch', () => {
    expect(mostWanted([[spice, spice, water], [spice, water], [spice]])).toEqual([{ ...spice, members: 3 }]);
  });
});
