import { describe, expect, it } from 'vitest';
import { mapAspectStyle } from '../../../src/features/map/utils/map-aspect';

describe('mapAspectStyle', () => {
  it('passes the map image size to CSS as unitless variables', () => {
    expect(mapAspectStyle({ width: 4096, height: 4096 })).toEqual({ '--map-w': '4096', '--map-h': '4096' });
    expect(mapAspectStyle({ width: '1200', height: '572' })).toEqual({ '--map-w': '1200', '--map-h': '572' });
  });

  it('sets nothing until the map config is known or when it is not a real size', () => {
    expect(mapAspectStyle(null)).toEqual({});
    expect(mapAspectStyle(undefined)).toEqual({});
    expect(mapAspectStyle({ width: 0, height: 400 })).toEqual({});
    expect(mapAspectStyle({ width: 'wide', height: 400 })).toEqual({});
    expect(mapAspectStyle({ width: 400, height: -1 })).toEqual({});
  });
});
