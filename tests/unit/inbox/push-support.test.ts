import { describe, expect, it } from 'vitest';
import {
  appleMobileVersion,
  isAppleMobile,
  pushSupport,
  type PushEnvironment,
} from '../../../src/features/inbox/push-support';

const IPHONE_26 =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1';
const IPHONE_16_3 =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 16_3_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.3 Mobile/15E148 Safari/604.1';
const IPAD_AS_MAC =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15';
const DESKTOP_CHROME =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';

const env = (overrides: Partial<PushEnvironment>): PushEnvironment => ({
  userAgent: DESKTOP_CHROME,
  maxTouchPoints: 0,
  standalone: false,
  hasServiceWorker: true,
  hasPushManager: true,
  hasNotification: true,
  permission: 'default',
  ...overrides,
});
const safariTab = { hasPushManager: false, hasNotification: false, permission: null };

describe('push support on iPhone and iPad (#133)', () => {
  it('recognises iPhone, iPod and iPad, including iPadOS reporting a Mac', () => {
    expect(isAppleMobile({ userAgent: IPHONE_26, maxTouchPoints: 5 })).toBe(true);
    expect(isAppleMobile({ userAgent: IPAD_AS_MAC, maxTouchPoints: 5 })).toBe(true);
    expect(isAppleMobile({ userAgent: IPAD_AS_MAC, maxTouchPoints: 0 })).toBe(false);
    expect(isAppleMobile({ userAgent: DESKTOP_CHROME, maxTouchPoints: 10 })).toBe(false);
  });

  it('reads the iOS version, including the frozen 18.6 that iOS 26 Safari reports', () => {
    expect(appleMobileVersion(IPHONE_26)).toEqual([18, 6]);
    expect(appleMobileVersion(IPHONE_16_3)).toEqual([16, 3]);
    expect(appleMobileVersion(IPAD_AS_MAC)).toBeNull();
  });

  it('asks an iPhone or iPad Safari tab to add the dashboard to the Home Screen', () => {
    expect(pushSupport(env({ userAgent: IPHONE_26, maxTouchPoints: 5, ...safariTab }))).toBe('ios-install');
    expect(pushSupport(env({ userAgent: IPAD_AS_MAC, maxTouchPoints: 5, ...safariTab }))).toBe('ios-install');
  });

  it('is ready in the Home Screen app, and points to Settings once blocked', () => {
    const installed = env({ userAgent: IPHONE_26, maxTouchPoints: 5, standalone: true });
    expect(pushSupport(installed)).toBe('ready');
    expect(pushSupport({ ...installed, permission: 'denied' })).toBe('blocked');
    expect(pushSupport({ ...installed, permission: 'granted' })).toBe('ready');
  });

  it('asks devices older than 16.4 to update, installed or not', () => {
    expect(pushSupport(env({ userAgent: IPHONE_16_3, maxTouchPoints: 5, ...safariTab }))).toBe('ios-update');
    expect(pushSupport(env({ userAgent: IPHONE_16_3, maxTouchPoints: 5, standalone: true, ...safariTab }))).toBe(
      'ios-update',
    );
  });

  it('an installed iPhone app without push, or another browser without it, is unsupported', () => {
    expect(pushSupport(env({ userAgent: IPHONE_26, maxTouchPoints: 5, standalone: true, ...safariTab }))).toBe(
      'unsupported',
    );
    expect(pushSupport(env({ hasServiceWorker: false }))).toBe('unsupported');
    expect(pushSupport(env({}))).toBe('ready');
    expect(pushSupport(env({ permission: 'denied' }))).toBe('blocked');
  });
});
