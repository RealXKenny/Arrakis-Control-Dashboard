/**
 * Economy overview for administrators (#148). Browser-safe: the flow list, the view shape and the pure arithmetic that
 * turns the stored daily counters into the page's totals.
 *
 * Every Solari movement the dashboard itself makes is counted once, at the moment its own record says it happened, in
 * one hash per UTC day (see `server/store.ts`). Flows fall into three groups:
 *
 *  - **source**: Solari the dashboard adds to the economy (prizes, rewards, casino payouts).
 *  - **sink**: Solari the dashboard takes out of the economy (casino stakes).
 *  - **movement**: Solari that only changes place (game to bank or casino and back, a bounty paid from one player to
 *    another). Shown for context; never counted as created or removed.
 *
 * Casino stakes and payouts are listed separately (not netted per round), so the figures can be checked against the
 * casino ledger entry by entry: a settled round's stake is the hold it released and its payout is what it credited.
 */

import { easternDay } from '../../lib/time/eastern';

export type EconomyFlowGroup = 'source' | 'sink' | 'movement';

export const ECONOMY_FLOWS = [
  { id: 'weekly-prize', group: 'source', label: 'Weekly Solaris and dungeon prizes' },
  { id: 'race-prize', group: 'source', label: 'Weekly race prizes' },
  { id: 'streak', group: 'source', label: 'Login streak rewards' },
  { id: 'achievement', group: 'source', label: 'Achievement rewards' },
  { id: 'event', group: 'source', label: 'Event attendance rewards' },
  { id: 'casino-payout', group: 'source', label: 'Casino payouts' },
  { id: 'casino-jackpot', group: 'source', label: 'Casino weekly jackpots' },
  { id: 'casino-stake', group: 'sink', label: 'Casino stakes' },
  { id: 'bank-deposit', group: 'movement', label: 'Bank deposits' },
  { id: 'bank-withdrawal', group: 'movement', label: 'Bank withdrawals' },
  { id: 'casino-deposit', group: 'movement', label: 'Casino deposits' },
  { id: 'casino-withdrawal', group: 'movement', label: 'Casino withdrawals' },
  { id: 'bounty', group: 'movement', label: 'Bounties paid to hunters' },
] as const satisfies ReadonlyArray<{ id: string; group: EconomyFlowGroup; label: string }>;

export type EconomyFlowId = (typeof ECONOMY_FLOWS)[number]['id'];

/** Flows a bank vault credit can carry: the rewards and prizes that are paid into the player bank. */
export type EconomySourceFlow = 'race-prize' | 'streak' | 'achievement' | 'event' | 'casino-jackpot';

/** Days the overview shows, today included. */
export const ECONOMY_DAYS = 30;

const FLOW_IDS = new Set<string>(ECONOMY_FLOWS.map((flow) => flow.id));
const GROUP = new Map<string, EconomyFlowGroup>(ECONOMY_FLOWS.map((flow) => [flow.id, flow.group]));

export function isEconomyFlow(value: unknown): value is EconomyFlowId {
  return typeof value === 'string' && FLOW_IDS.has(value);
}

/** One flow's total: how many movements and how much Solari (exact whole-number text). */
export type FlowTotal = { count: number; solari: string };

/** The Solari characters held in game, as the Solaris leaderboard last read it on that day. */
export type CirculationReading = { solari: string; players: number; at: number };

export type EconomyDay = {
  /** UTC day, `YYYY-MM-DD`. */
  day: string;
  flows: Partial<Record<EconomyFlowId, FlowTotal>>;
  /** Solari the dashboard added that day (all source flows). */
  created: string;
  /** Solari the dashboard removed that day (all sink flows). */
  removed: string;
  /** created - removed; negative when more left than came in. */
  net: string;
  circulation: CirculationReading | null;
};

export type EconomyView = {
  /** Oldest first, one row per day of the window, empty days included. */
  days: EconomyDay[];
  /** Per-flow totals over the whole window. */
  totals: Record<EconomyFlowId, FlowTotal>;
  created: string;
  removed: string;
  net: string;
  /** The newest circulation reading in the window, or null when none was recorded. */
  circulation: CirculationReading | null;
};

/** The raw stored day: `<flow>:n` and `<flow>:sum` counters plus the circulation fields. */
export type StoredEconomyDay = { day: string; fields: Record<string, string> };

const WHOLE = /^\d{1,20}$/;
const whole = (value: string | undefined): bigint => (value && WHOLE.test(value) ? BigInt(value) : 0n);
const count = (value: string | undefined): number => {
  const n = Number(value);
  return Number.isSafeInteger(n) && n > 0 ? n : 0;
};

/** New York day id of an instant. */
export function economyDay(at: number): string {
  return easternDay(at);
}

/** The window's day ids, oldest first, ending with today (New York). */
export function economyWindow(now: number, days = ECONOMY_DAYS): string[] {
  // Noon UTC is the same calendar day in New York, so stepping back whole days stays on the right dates.
  const today = Date.parse(`${easternDay(now)}T12:00:00Z`);
  return Array.from({ length: days }, (_, index) => economyDay(today - (days - 1 - index) * 86_400_000));
}

function parseCirculation(fields: Record<string, string>): CirculationReading | null {
  const at = Number(fields.circulationAt);
  if (!WHOLE.test(fields.circulation ?? '') || !Number.isSafeInteger(at) || at <= 0) return null;
  return { solari: whole(fields.circulation).toString(), players: count(fields.circulationPlayers), at };
}

/**
 * Builds the page view from the stored days. Unknown or damaged counters read as zero rather than failing the page;
 * a day missing from `stored` is an empty day.
 */
export function buildEconomyView(stored: readonly StoredEconomyDay[], now: number, days = ECONOMY_DAYS): EconomyView {
  const byDay = new Map(stored.map((row) => [row.day, row.fields]));
  const sums = new Map<EconomyFlowId, { count: number; solari: bigint }>(
    ECONOMY_FLOWS.map((flow) => [flow.id, { count: 0, solari: 0n }]),
  );
  let created = 0n;
  let removed = 0n;
  let circulation: CirculationReading | null = null;
  const rows = economyWindow(now, days).map((day): EconomyDay => {
    const fields = byDay.get(day) ?? {};
    const flows: Partial<Record<EconomyFlowId, FlowTotal>> = {};
    let dayCreated = 0n;
    let dayRemoved = 0n;
    for (const flow of ECONOMY_FLOWS) {
      const n = count(fields[`${flow.id}:n`]);
      const solari = whole(fields[`${flow.id}:sum`]);
      if (!n && !solari) continue;
      flows[flow.id] = { count: n, solari: solari.toString() };
      const sum = sums.get(flow.id)!;
      sum.count += n;
      sum.solari += solari;
      if (GROUP.get(flow.id) === 'source') dayCreated += solari;
      if (GROUP.get(flow.id) === 'sink') dayRemoved += solari;
    }
    created += dayCreated;
    removed += dayRemoved;
    const reading = parseCirculation(fields);
    if (reading && (!circulation || reading.at > circulation.at)) circulation = reading;
    return {
      day,
      flows,
      created: dayCreated.toString(),
      removed: dayRemoved.toString(),
      net: (dayCreated - dayRemoved).toString(),
      circulation: reading,
    };
  });
  const totals = Object.fromEntries(
    [...sums].map(([id, sum]) => [id, { count: sum.count, solari: sum.solari.toString() }]),
  ) as Record<EconomyFlowId, FlowTotal>;
  return {
    days: rows,
    totals,
    created: created.toString(),
    removed: removed.toString(),
    net: (created - removed).toString(),
    circulation,
  };
}
