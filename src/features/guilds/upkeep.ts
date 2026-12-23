/** Low base power warnings for guild officers (roadmap d238), from the game database. */
export type PowerWarning = { player: string; base: string; secondsLeft: number; at: number };
export type BaseUpkeep = { member: string; base: string; hoursLeft: number; readingAt: number };

const WINDOW_MS = 7 * 86_400_000;

/**
 * The newest warning per member and base, among the guild's own members. The hours left are an estimate: what the
 * game reported, less the time since. Refuelling after the reading is not visible until the game warns again.
 */
export function baseUpkeep(
  warnings: readonly PowerWarning[],
  members: ReadonlyMap<string, string>,
  now: number,
): BaseUpkeep[] {
  const newest = new Map<string, PowerWarning>();
  for (const warning of warnings) {
    if (!members.has(warning.player) || now - warning.at > WINDOW_MS) continue;
    const key = `${warning.player}\n${warning.base}`;
    if (warning.at > (newest.get(key)?.at ?? 0)) newest.set(key, warning);
  }
  return [...newest.values()]
    .map((warning) => ({
      member: members.get(warning.player)!,
      base: warning.base,
      hoursLeft: Math.max(0, Math.floor((warning.secondsLeft - (now - warning.at) / 1000) / 3600)),
      readingAt: warning.at,
    }))
    .sort((a, b) => a.hoursLeft - b.hoursLeft)
    .slice(0, 50);
}
