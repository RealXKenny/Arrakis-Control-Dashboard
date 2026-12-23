type BadgeTarget = {
  setAppBadge?: (count?: number) => Promise<void>;
  clearAppBadge?: () => Promise<void>;
};

/**
 * The number on the installed app's icon (#314). Browsers without the Badging API, or that refuse it, show nothing.
 */
export function showUnreadBadge(count: number, target: BadgeTarget = navigator as BadgeTarget) {
  const done = count > 0 ? target.setAppBadge?.(count) : target.clearAppBadge?.();
  void done?.catch(() => undefined);
}
