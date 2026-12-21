/**
 * The site-wide game server outage banner (#177). Plain data and pure functions, shared by the server (which decides
 * whether the Console or the game server is down) and the banner in the browser (which shows it and how old the
 * data is). Browser-safe: no server imports.
 *
 * Two sources decide the state, so the banner appears quickly and clears on its own:
 * - the `status-checks` worker's latest board in Redis (checked once a minute, shared by every dashboard process);
 * - this process's own Console circuit breaker (`provider-health.ts`), which opens after five failed reads in a row,
 *   often well before the next status check.
 * Either one saying the Console cannot be reached shows the banner; both must agree it is back for it to clear.
 */
export type OutageKind = 'console' | 'game';

export type OutageState = {
  /** `null` when everything answered at the last check (no banner). */
  kind: OutageKind | null;
  /** When the outage started (epoch ms), when known. */
  since: number | null;
  /** When the Console last answered: the age of every Console reading the pages show while it is down. */
  lastGoodAt: number | null;
  /** When the state was worked out (epoch ms). */
  checkedAt: number;
};

/** How often the banner asks again while the page is visible. With the once-a-minute worker this keeps the banner
 * within about a minute of an outage starting or ending. */
export const OUTAGE_POLL_MS = 20_000;

/** The worker checks every minute; a board older than this cannot vouch for anything and is ignored. */
export const OUTAGE_BOARD_MAX_AGE_MS = 3 * 60_000;

type BoardComponent = { id: string; state: string };

/** The facts `outageFrom` needs; each is optional so one missing source never invents an outage. */
export type OutageInputs = {
  board: { checkedAt: number; components: BoardComponent[] } | null;
  /** When the Console component last changed to its current state, from the board's event list. */
  consoleChangedAt: number | null;
  /** When the game server component last changed to its current state. */
  gameChangedAt: number | null;
  /** This process's Console breaker. */
  breaker: { open: boolean; since: number | null };
  now: number;
};

/**
 * Decide the banner. A stale board (worker stopped, Redis down) is ignored rather than trusted: no reading is not an
 * outage, and the breaker still reports one the process can see for itself.
 */
export function outageFrom({ board, consoleChangedAt, gameChangedAt, breaker, now }: OutageInputs): OutageState {
  const fresh = board && now - board.checkedAt <= OUTAGE_BOARD_MAX_AGE_MS ? board : null;
  const state = (id: string) => fresh?.components.find((component) => component.id === id)?.state ?? null;
  const consoleState = state('console-api');
  const gameState = state('game-server');
  const boardConsoleDown = consoleState === 'down';
  if (boardConsoleDown || breaker.open) {
    const starts = [boardConsoleDown ? consoleChangedAt : null, breaker.open ? breaker.since : null].filter(
      (value): value is number => typeof value === 'number',
    );
    const since = starts.length ? Math.min(...starts) : null;
    return { kind: 'console', since, lastGoodAt: since, checkedAt: now };
  }
  // The Console answers but reports the game server itself down: Console data still arrives, game data may not.
  if (gameState === 'down') return { kind: 'game', since: gameChangedAt, lastGoodAt: null, checkedAt: now };
  return { kind: null, since: null, lastGoodAt: null, checkedAt: now };
}

/** Strict check of the API answer in the browser: anything unexpected means "no banner", never a false alarm. */
export function parseOutage(value: unknown): OutageState | null {
  if (!value || typeof value !== 'object') return null;
  const data = value as Record<string, unknown>;
  const kind = data.kind === 'console' || data.kind === 'game' ? data.kind : data.kind === null ? null : undefined;
  const time = (raw: unknown) => (typeof raw === 'number' && Number.isFinite(raw) && raw > 0 ? raw : null);
  if (kind === undefined || typeof data.checkedAt !== 'number') return null;
  return { kind, since: time(data.since), lastGoodAt: time(data.lastGoodAt), checkedAt: data.checkedAt };
}
