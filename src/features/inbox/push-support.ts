/**
 * Whether this browser can turn on device notifications (#28), and when not, why (#133). Browser-safe and pure: the
 * caller passes what it read from `navigator` and `window`, so the rules are tested without a browser.
 *
 * iPhone and iPad (iOS and iPadOS 16.4 or later) offer Web Push only to a site added to the Home Screen and opened
 * from its icon: in a Safari tab `PushManager` does not exist at all. So on those devices "not supported" almost
 * always means "not installed yet", and the settings show the steps instead of a dead end. iOS 26 Safari reports a
 * frozen OS version (18.6) in its user agent, which is still above 16.4, so the version check only catches devices
 * that really are older.
 */
export type PushSupport =
  /** Push can be turned on (the permission prompt may still be answered either way). */
  | 'ready'
  /** iPhone or iPad in a browser tab: add to the Home Screen and open it from there. */
  | 'ios-install'
  /** iPhone or iPad older than 16.4: no Web Push until the system is updated. */
  | 'ios-update'
  /** The member blocked notifications for this site earlier; only the device or browser settings can undo it. */
  | 'blocked'
  /** Any other browser without Web Push. */
  | 'unsupported';

export type PushEnvironment = {
  userAgent: string;
  /** `navigator.maxTouchPoints`: iPadOS Safari reports a Mac user agent, the touch screen gives it away. */
  maxTouchPoints: number;
  /** `display-mode: standalone` matched, or the legacy `navigator.standalone` is true. */
  standalone: boolean;
  hasServiceWorker: boolean;
  hasPushManager: boolean;
  hasNotification: boolean;
  /** `Notification.permission` when Notification exists. */
  permission: 'default' | 'granted' | 'denied' | null;
};

/** iPhone, iPod or iPad, including iPadOS that reports itself as a Mac. */
export function isAppleMobile(environment: Pick<PushEnvironment, 'userAgent' | 'maxTouchPoints'>): boolean {
  if (/\b(iPhone|iPad|iPod)\b/.test(environment.userAgent)) return true;
  return /\bMacintosh\b/.test(environment.userAgent) && environment.maxTouchPoints > 1;
}

/** The iOS version in the user agent (`OS 17_4 like Mac OS X`), or null when it has none (iPadOS as a Mac). */
export function appleMobileVersion(userAgent: string): [number, number] | null {
  const match = /\bOS (\d{1,2})_(\d{1,2})(?:_\d{1,2})? like Mac OS X/.exec(userAgent);
  return match ? [Number(match[1]), Number(match[2])] : null;
}

export function pushSupport(environment: PushEnvironment): PushSupport {
  const apple = isAppleMobile(environment);
  if (apple) {
    const version = appleMobileVersion(environment.userAgent);
    if (version && (version[0] < 16 || (version[0] === 16 && version[1] < 4))) return 'ios-update';
  }
  const capable = environment.hasServiceWorker && environment.hasPushManager && environment.hasNotification;
  if (!capable) return apple && !environment.standalone ? 'ios-install' : 'unsupported';
  return environment.permission === 'denied' ? 'blocked' : 'ready';
}

/** Reads the environment from the running browser. Only call it after hydration (it reads `window`). */
export function browserPushEnvironment(): PushEnvironment {
  const nav = navigator as Navigator & { standalone?: boolean };
  return {
    userAgent: nav.userAgent,
    maxTouchPoints: nav.maxTouchPoints ?? 0,
    standalone: window.matchMedia?.('(display-mode: standalone)').matches === true || nav.standalone === true,
    hasServiceWorker: 'serviceWorker' in nav,
    hasPushManager: 'PushManager' in window,
    hasNotification: 'Notification' in window,
    permission: 'Notification' in window ? Notification.permission : null,
  };
}
