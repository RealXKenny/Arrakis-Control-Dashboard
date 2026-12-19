import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { config, z } from 'zod';
import { zodJitlessBootScript } from '../../../src/components/layout/zod-jitless-boot';

/* #213 follow-up: the head script turns off zod's `Function("")` probe, which Firefox and Safari reported as a CSP
 * violation on every page. */
afterEach(() => {
  config({ jitless: false });
});

describe('zod jitless boot script', () => {
  it('sets the flag zod reads, without importing zod', () => {
    config({ jitless: false });
    new Function(zodJitlessBootScript())();
    expect(config().jitless).toBe(true);
    expect(z.object({ a: z.string() }).parse({ a: 'x' })).toEqual({ a: 'x' });
  });

  it('creates the settings object when zod has not loaded yet', () => {
    const scope = {} as { __zod_globalConfig?: { jitless?: boolean } };
    new Function('globalThis', zodJitlessBootScript())(scope);
    expect(scope.__zod_globalConfig).toEqual({ jitless: true });
  });

  it('runs in the root layout head before the page scripts', () => {
    const layout = readFileSync('src/app/layout.tsx', 'utf8');
    expect(layout).toMatch(/<script id="arrakis-zod-boot" nonce=\{nonce\}/);
    expect(layout.indexOf('arrakis-zod-boot')).toBeLessThan(layout.indexOf('<body'));
  });
});
