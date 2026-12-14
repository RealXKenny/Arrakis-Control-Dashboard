import { NextRequest } from 'next/server';
import { afterEach, expect, it, vi } from 'vitest';
import { proxy } from '../../../src/proxy';

it('issues a fresh script nonce per request without allowing arbitrary inline scripts', () => {
  const nonces = [1, 2].map(() => {
    const response = proxy(new NextRequest('http://127.0.0.1:2008/portal')) as Response;
    const policy = response.headers.get('Content-Security-Policy') ?? '';
    const script = policy.split('; ').find((directive) => directive.startsWith('script-src ')) ?? '';
    const nonce = /'nonce-([A-Za-z0-9+/]{22}==)'/.exec(script)?.[1];
    expect(nonce).toBeDefined();
    expect(script).not.toContain("'unsafe-inline'");
    expect(script).not.toContain("'strict-dynamic'");
    // Next.js reads the forwarded request headers to attach the nonce to its own scripts.
    expect(response.headers.get('x-middleware-request-x-nonce')).toBe(nonce);
    return nonce;
  });
  expect(nonces[0]).not.toBe(nonces[1]);
});

afterEach(() => {
  vi.unstubAllEnvs();
});

const directive = (policy: string, name: string) =>
  policy.split('; ').find((entry) => entry.startsWith(name + ' ')) ?? '';

it('allows no third-party script, connect or image origins when the Ko-fi button is off', () => {
  vi.stubEnv('KOFI_WIDGET', 'off');
  const response = proxy(new NextRequest('http://127.0.0.1:2008/portal')) as Response;
  const policy = response.headers.get('Content-Security-Policy') ?? '';
  expect(policy).not.toMatch(/announcify/i);
  const directive = (name: string) => policy.split('; ').find((entry) => entry.startsWith(name + ' ')) ?? '';
  expect(directive('script-src')).not.toMatch(/https:/);
  expect(directive('connect-src')).not.toMatch(/https:/);
  expect(directive('img-src')).not.toMatch(/https:/);
});

it('frames only Discord on every page, the service status page included, when the Ko-fi button is off', () => {
  vi.stubEnv('KOFI_WIDGET', 'off');
  for (const path of ['/status', '/status/', '/portal', '/chat']) {
    const policy = proxy(new NextRequest(`http://127.0.0.1:2008${path}`)).headers.get('Content-Security-Policy') ?? '';
    expect(policy.split('; ').find((entry) => entry.startsWith('frame-src'))).toBe('frame-src https://discord.com');
    expect(policy).not.toContain('hetrix');
  }
});

it('allows only the Ko-fi origins the support button needs when it is on (the default)', () => {
  vi.stubEnv('KOFI_WIDGET', '');
  const policy = proxy(new NextRequest('http://127.0.0.1:2008/portal')).headers.get('Content-Security-Policy') ?? '';
  expect(directive(policy, 'script-src')).toMatch(/^script-src 'self' 'nonce-[^']+' https:\/\/storage\.ko-fi\.com$/);
  expect(directive(policy, 'frame-src')).toBe('frame-src https://discord.com https://ko-fi.com');
  expect(directive(policy, 'img-src')).toBe("img-src 'self' data: blob: https://storage.ko-fi.com https://ko-fi.com");
  expect(directive(policy, 'style-src')).toContain('https://storage.ko-fi.com');
  expect(directive(policy, 'connect-src')).not.toMatch(/https:/);
  expect(directive(policy, 'script-src')).not.toContain("'unsafe-inline'");
});

it('keeps Ko-fi out of the Discord Activity frame', () => {
  vi.stubEnv('KOFI_WIDGET', 'realxkenny');
  vi.stubEnv('POKER_ACTIVITY_ENABLED', 'true');
  const policy = proxy(new NextRequest('http://127.0.0.1:2008/activity/poker')).headers.get('Content-Security-Policy');
  expect(policy).not.toContain('ko-fi');
});
