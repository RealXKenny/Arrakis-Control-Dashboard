/** Turns an audit event name such as `staff.member_timeout` into a short readable label. */
export function eventLabel(event: string): string {
  const words = event
    .replace(/^(staff|moderation|auth|admin|marketplace|security)\./, '')
    .replace(/[._-]+/g, ' ')
    .trim();
  return words ? words[0]!.toUpperCase() + words.slice(1) : event;
}

export function outcomeState(outcome: string): string {
  if (outcome === 'success' || outcome === 'ok') return 'good';
  if (outcome === 'denied') return 'warn';
  if (outcome === 'failure' || outcome === 'error') return 'bad';
  return '';
}
