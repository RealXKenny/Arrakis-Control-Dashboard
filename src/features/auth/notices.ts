const NOTICES = new Map<string, string>([
  ['role', 'Your Discord account does not have the required guild role yet.'],
  [
    'restricted',
    'Your dashboard access is paused by the server staff. Ask a moderator in Discord if you think this is a mistake.',
  ],
  ['guild', 'Join the Discord server first, then sign in again.'],
  ['unavailable', 'Discord could not be reached. Please try again in a moment.'],
  ['expired', 'That sign-in took too long or was started in another browser. Please sign in again.'],
  ['cancelled', 'Sign-in was cancelled on Discord.'],
  ['denied', 'Discord did not accept that sign-in. Please try again.'],
]);

/**
 * Message for the `?error=` code on the sign-in page. A Map is used on purpose: the code comes from the URL, and an
 * object lookup would hand back inherited members such as `constructor` instead of falling back to the generic text.
 */
export function signInNotice(error: string | undefined): string | undefined {
  if (!error) return undefined;
  return NOTICES.get(error) ?? 'Sign-in failed. Please try again.';
}
