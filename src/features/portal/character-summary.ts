/** Browser-safe helpers for the Portal's character card. */

/** Unspent skill points as a positive whole number, or null when none are waiting or the reading is missing. */
export function pendingSkillPoints(value: unknown): number | null {
  const points = typeof value === 'string' && value.trim() !== '' ? Number(value) : value;
  return typeof points === 'number' && Number.isInteger(points) && points > 0 ? points : null;
}

/** Whether a Console status string means the character is in the game right now. */
export function isOnlineStatus(status: string | null | undefined): boolean {
  return /^\s*online\s*$/i.test(status ?? '');
}
