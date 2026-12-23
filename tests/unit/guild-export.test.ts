import { describe, expect, it } from 'vitest';
import { buildGuildExport, exportFileName, EXPORT_SECTIONS } from '../../src/features/guilds/export';

describe('guild export', () => {
  it('collects every section and lists the ones it could not read', async () => {
    const result = await buildGuildExport(
      { id: 'g1', name: 'House Tess' },
      [{ rank: 'Leader', names: ['Chani'] }],
      async (section) => {
        if (section === 'polls') throw new Error('down');
        return { section };
      },
      new Date('2026-12-23T00:00:00Z'),
    );
    expect(Object.keys(result.sections)).toHaveLength(EXPORT_SECTIONS.length - 1);
    expect(result.unavailable).toEqual(['polls']);
    expect(result).toMatchObject({ guild: 'House Tess', exportedAt: '2026-12-23T00:00:00.000Z' });
  });

  it('makes a safe file name', () => {
    const day = new Date('2026-12-23T00:00:00Z');
    expect(exportFileName('House “Tess” / 1', day)).toBe('guild-house-tess-1-2026-12-23.json');
    expect(exportFileName('砂漠', day)).toBe('guild-export-2026-12-23.json');
  });
});
