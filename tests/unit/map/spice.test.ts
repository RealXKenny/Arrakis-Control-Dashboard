import { describe, expect, it } from 'vitest';
import { activeSpiceFields, MAX_SPICE_FIELDS, spiceBySector, spiceSize } from '../../../src/features/map/spice';
import { worldReading } from '../../../src/features/portal/world';

describe('active spice fields', () => {
  it('keeps only the id, sector and size of active fields', () => {
    const fields = activeSpiceFields([
      { type: 'spice_active', id: '4101', subtype: 'Large', sector: 'D5', x: 1, y: 2, partition_id: 7 },
      { type: 'spice_active', id: 4102, subtype: 'Small', sector: 'D5' },
      { type: 'spice_active', id: '4103', subtype: 'Medium', sector: 'nowhere' },
      { type: 'spice_active', id: '4101', subtype: 'Large', sector: 'D5' },
      { type: 'spice_active', id: 'bad id <script>', subtype: 'Large', sector: 'A1' },
      { type: 'spice', id: '9000', subtype: 'Large', sector: 'A1' },
      { type: 'spice_active', id: '4104', subtype: 'Huge', sector: 'I9' },
      null,
    ]);
    expect(fields).toEqual([
      { id: '4101', sector: 'D5', size: 'large' },
      { id: '4102', sector: 'D5', size: 'small' },
      { id: '4103', sector: null, size: 'medium' },
      { id: '4104', sector: 'I9', size: null },
    ]);
  });

  it('is bounded', () => {
    const rows = Array.from({ length: MAX_SPICE_FIELDS + 50 }, (_, index) => ({
      type: 'spice_active',
      id: String(index),
      subtype: 'Small',
      sector: 'A1',
    }));
    expect(activeSpiceFields(rows)).toHaveLength(MAX_SPICE_FIELDS);
  });

  it('normalizes sizes', () => {
    expect(spiceSize(' LARGE ')).toBe('large');
    expect(spiceSize('')).toBeNull();
    expect(spiceSize(3)).toBeNull();
  });

  it('groups by sector, richest first', () => {
    expect(
      spiceBySector([
        { id: '1', sector: 'B2', size: 'small' },
        { id: '2', sector: 'B2', size: 'small' },
        { id: '3', sector: 'E7', size: 'large' },
        { id: '4', sector: 'A1', size: 'small' },
        { id: '5', sector: 'A1', size: 'medium' },
        { id: '6', sector: null, size: 'large' },
        { id: '7', sector: 'C3', size: null },
      ]),
    ).toEqual([
      { sector: 'E7', large: 1, medium: 0, small: 0, total: 1 },
      { sector: 'A1', large: 0, medium: 1, small: 1, total: 2 },
      { sector: 'B2', large: 0, medium: 0, small: 2, total: 2 },
      { sector: 'C3', large: 0, medium: 0, small: 0, total: 1 },
    ]);
  });

  it('reaches the world reading without private fields', () => {
    const reading = worldReading(
      'DeepDesert',
      {
        capabilities: { spice_active: true },
        rows: [{ type: 'spice_active', id: '77', subtype: 'Large', sector: 'G4', account_id: 'private', x: 5, y: 6 }],
      },
      null,
      null,
    );
    expect(reading.spice).toEqual({ count: 1, sectors: ['G4'], fields: [{ id: '77', sector: 'G4', size: 'large' }] });
    expect(JSON.stringify(reading)).not.toMatch(/private|"x"/);
  });
});
