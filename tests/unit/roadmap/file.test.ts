import { describe, expect, it } from 'vitest';
import { fileEntries, parseRoadmapFile } from '../../../src/features/roadmap/server/file';

describe('the roadmap data file', () => {
  it('is valid, with every entry listed once', () => {
    const entries = fileEntries();
    expect(entries.length).toBeGreaterThan(200);
    expect(new Set(entries.map((entry) => entry.id)).size).toBe(entries.length);
    // No GitHub issue stands behind a file entry, so nothing to link to.
    expect(entries.every((entry) => entry.url === '')).toBe(true);
  });

  it('turns a row into a roadmap entry and refuses unknown fields', () => {
    const row = { id: 'a1b2c3d4', project: 'bot', number: 5, title: 'Thing', status: 'planned', target: '2027-03' };
    expect(parseRoadmapFile({ updatedAt: '2026-12-22', entries: [row] })[0]).toMatchObject({
      id: 'a1b2c3d4',
      legacyId: 'RealXKenny/Arrakis-Control-Bot#5',
      category: 'bot',
      target: { year: 2027, month: 3 },
    });
    expect(() => parseRoadmapFile({ updatedAt: '2026-12-22', entries: [{ ...row, secret: 1 }] })).toThrow();
  });
});
