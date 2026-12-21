import '../../../lib/assert-server';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { getServerEnv } from '../../../config/env';
import { AppError } from '../../../lib/errors';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { NextResponse } from '../../../server/pages-api';
import { COOLDOWN_MINUTES, TEMPLATE_ID, WATCH_LIMIT, type Planner, type Watch } from '../../market/planner';
import { enrollMarketAlerts, readMarketAlertDm } from '../../market/server/alert-watch';
import { searchMarket } from '../../market/server/history-lookup';
import type { MarketItem } from '../../market/normalize';
import { readPlanner, savePlanner } from '../../market/server/planner-store';
import { readRestriction } from '../../staff/server/store';
import { refuseBotRequest } from './auth';

/**
 * Market price alerts from Discord (`POST /api/v1/bot/market-watch`, #74): the bot's `/market-watch`.
 *
 * The watchlist is the member's own market planner record (`planner-store.ts`), the same one the dashboard's Market
 * planner edits, so a watch added in Discord shows on the planner and the other way round. Price checks and DMs stay
 * with the dashboard's alert worker (`alert-watch.ts`): adding a watch with a threshold enrols the member exactly like
 * saving the planner does.
 *
 * Actions:
 * - `search`: item suggestions for the bot's autocomplete, from the cached exchange search (60 s per query).
 * - `list`: the member's watches and whether price DMs are on.
 * - `add`: watch an item (or change the thresholds of an existing watch on the same item and grade).
 * - `remove`: stop watching one of the member's watches, by its ID.
 *
 * Writes use the planner's revision check. A concurrent save on the website makes the write retry once on the fresh
 * record, so neither side silently overwrites the other's changes; a second conflict is reported, never forced.
 * The bot names only the member who ran the command; the planner key is derived from that Discord ID alone.
 */
const SNOWFLAKE = /^\d{15,25}$/;
const WHOLE = /^(0|[1-9][0-9]{0,29})$/;
const member = {
  userId: z.string().regex(SNOWFLAKE),
  guildId: z.string().regex(SNOWFLAKE),
  username: z.string().max(100).default(''),
  roles: z.array(z.string().regex(SNOWFLAKE)).max(50).default([]),
};
const grade = z.number().int().min(0).max(99).nullable().default(null);
const price = z.string().regex(WHOLE).nullable().default(null);
const schema = z.union([
  z.object({ ...member, action: z.literal('search'), q: z.string().trim().min(1).max(100) }).strict(),
  z.object({ ...member, action: z.literal('list') }).strict(),
  z
    .object({
      ...member,
      action: z.literal('add'),
      item: z.string().trim().min(1).max(128),
      grade,
      below: price,
      above: price,
      cooldownMinutes: z
        .union(COOLDOWN_MINUTES.map((value) => z.literal(value)))
        .default(60 as (typeof COOLDOWN_MINUTES)[number]),
    })
    .strict(),
  z.object({ ...member, action: z.literal('remove'), watchId: z.uuid() }).strict(),
]);
type Input = z.infer<typeof schema>;

/** Autocomplete suggestions per answer: Discord shows at most 25. */
const SUGGESTIONS = 25;

function answer(body: Record<string, unknown>, status = 200) {
  return NextResponse.json({ ok: status === 200, apiVersion: '1', ...body }, { status });
}
function refuse(code: string, error: string, status: number) {
  return answer({ status: 'refused', code, error }, status);
}

function plannerUrl(): string | null {
  const appUrl = getServerEnv().APP_URL;
  return appUrl ? new URL('/market/planner', appUrl).toString() : null;
}

const sameItem = (watch: Pick<Watch, 'templateId' | 'grade'>, templateId: string, itemGrade: number | null) =>
  watch.templateId.toLowerCase() === templateId.toLowerCase() && watch.grade === itemGrade;

const hasThresholds = (watches: Watch[]) => watches.some((watch) => watch.below !== null || watch.above !== null);

function publicWatch(watch: Watch) {
  return {
    id: watch.id,
    templateId: watch.templateId,
    name: watch.name,
    grade: watch.grade,
    below: watch.below,
    above: watch.above,
    cooldownMinutes: watch.cooldownMinutes,
  };
}

/**
 * Read, change and save the planner with one retry on a revision conflict. `change` returns the new planner, or a
 * refusal that ends the write without saving (for example the watch limit). It runs again on the fresh record after
 * a conflict, so its checks always apply to what is actually stored.
 */
async function updatePlanner<T>(
  userId: string,
  change: (planner: Planner) => { planner: Planner; result: T } | { refusal: ReturnType<typeof refuse> },
): Promise<{ planner: Planner; result: T } | { refusal: ReturnType<typeof refuse> }> {
  for (let attempt = 0; ; attempt += 1) {
    const record = await readPlanner(userId);
    const changed = change(record.planner);
    if ('refusal' in changed) return changed;
    try {
      const saved = await savePlanner(userId, record.revision, changed.planner);
      return { planner: saved.planner, result: changed.result };
    } catch (error) {
      if (attempt === 0 && error instanceof AppError && error.code === 'PLANNER_CONFLICT') continue;
      throw error;
    }
  }
}

/**
 * Pure: the exchange row whose template ID or name is exactly what the member picked (case ignored). Unlike
 * `/market-history`, a watch never falls back to the most listed partial match: alerting on the wrong item is worse
 * than asking the member to pick a suggestion. Grade is not matched here; it only scopes the watch.
 */
export function exactItem(items: MarketItem[], wanted: string): MarketItem | null {
  const needle = wanted.trim().toLowerCase();
  const valid = items.filter((item) => item.templateId && TEMPLATE_ID.test(item.templateId));
  return (
    valid.find((item) => item.templateId.toLowerCase() === needle) ??
    valid.find((item) => item.name.trim().toLowerCase() === needle) ??
    null
  );
}

async function search(input: Extract<Input, { action: 'search' }>) {
  const items = await searchMarket(input.q);
  if (!items) return answer({ status: 'unavailable', error: 'The market is unavailable right now.' }, 503);
  const suggestions = items
    .filter((item) => item.templateId && TEMPLATE_ID.test(item.templateId))
    .slice(0, SUGGESTIONS)
    .map((item) => ({
      templateId: item.templateId,
      name: item.name.slice(0, 120),
      grade: item.grade,
      lowestPrice: item.lowestPrice,
    }));
  return answer({ status: 'ok', items: suggestions });
}

async function list(userId: string) {
  const { planner } = await readPlanner(userId);
  const dmAlerts = await readMarketAlertDm(userId).catch(() => true);
  return answer({
    status: 'ok',
    watches: planner.watches.map(publicWatch),
    limit: WATCH_LIMIT,
    dmAlerts,
    url: plannerUrl(),
  });
}

async function add(input: Extract<Input, { action: 'add' }>) {
  if (input.below === null && input.above === null)
    return refuse('NO_THRESHOLD', 'Set a price to alert below, above, or both.', 400);
  if (input.below !== null && input.above !== null && BigInt(input.below) >= BigInt(input.above))
    return refuse('INVALID_THRESHOLD', 'The low alert price must be below the high one.', 400);
  // The item is resolved on the exchange, never taken from the request: the name stored on the planner is the
  // market's own, and an unknown item cannot be watched.
  const items = await searchMarket(input.item);
  if (!items) return answer({ status: 'unavailable', error: 'The market is unavailable right now.' }, 503);
  const item = exactItem(items, input.item);
  if (!item) return refuse('NOT_FOUND', 'No market item matches that name. Pick one of the suggestions.', 404);
  const outcome = await updatePlanner(input.userId, (planner) => {
    const existing = planner.watches.find((watch) => sameItem(watch, item.templateId, input.grade));
    if (existing) {
      const watch: Watch = {
        ...existing,
        below: input.below,
        above: input.above,
        cooldownMinutes: input.cooldownMinutes,
      };
      return {
        planner: { ...planner, watches: planner.watches.map((entry) => (entry.id === existing.id ? watch : entry)) },
        result: { watch, updated: true },
      };
    }
    if (planner.watches.length >= WATCH_LIMIT)
      return { refusal: refuse('WATCH_LIMIT', `Remove a watch before adding more than ${WATCH_LIMIT}.`, 409) };
    const watch: Watch = {
      id: randomUUID(),
      templateId: item.templateId,
      name: item.name.trim().slice(0, 120) || item.templateId,
      grade: input.grade,
      below: input.below,
      above: input.above,
      cooldownMinutes: input.cooldownMinutes,
    };
    return { planner: { ...planner, watches: [...planner.watches, watch] }, result: { watch, updated: false } };
  });
  if ('refusal' in outcome) return outcome.refusal;
  // Same enrolment as saving the planner on the website: the alert worker starts checking this member's watches.
  await enrollMarketAlerts(input.userId, hasThresholds(outcome.planner.watches)).catch(() => undefined);
  const dmAlerts = await readMarketAlertDm(input.userId).catch(() => true);
  return answer({
    status: 'ok',
    watch: publicWatch(outcome.result.watch),
    updated: outcome.result.updated,
    lowestPrice: item.lowestPrice,
    count: outcome.planner.watches.length,
    limit: WATCH_LIMIT,
    dmAlerts,
    url: plannerUrl(),
  });
}

async function remove(input: Extract<Input, { action: 'remove' }>) {
  const outcome = await updatePlanner(input.userId, (planner) => {
    const watch = planner.watches.find((entry) => entry.id === input.watchId);
    if (!watch) return { refusal: refuse('NOT_FOUND', 'That watch is not on your market planner any more.', 404) };
    return { planner: { ...planner, watches: planner.watches.filter((entry) => entry !== watch) }, result: watch };
  });
  if ('refusal' in outcome) return outcome.refusal;
  // Without any thresholds left the member leaves the check queue; their DM setting is kept.
  await enrollMarketAlerts(input.userId, hasThresholds(outcome.planner.watches)).catch(() => undefined);
  return answer({
    status: 'ok',
    removed: publicWatch(outcome.result),
    count: outcome.planner.watches.length,
    limit: WATCH_LIMIT,
    url: plannerUrl(),
  });
}

export async function POST(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:market-watch', limit: 240 });
  if (refused) return refused;
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return answer({ status: 'invalid', error: 'Invalid market watch request.' }, 400);
  const input = parsed.data;
  const guildId = getServerEnv().DISCORD_GUILD_ID;
  if (!guildId || input.guildId !== guildId)
    return refuse('WRONG_GUILD', 'Market alerts are only on the community server.', 403);
  // Autocomplete fires on every keystroke (item search for `add`, the member's own list for `remove`), so reads get
  // a wider per-member allowance than changes. Exchange searches are cached 60 seconds per query on top of that.
  const reading = input.action === 'search' || input.action === 'list';
  const limit = await checkRateLimit(`bot:v1:market-watch:${reading ? 'read' : 'edit'}:${input.userId}`, {
    limit: reading ? 40 : 15,
    windowMs: 60_000,
  });
  if (!limit.allowed) return answer({ status: 'limited', retryAfter: limit.retryAfter }, 429);
  try {
    if (await readRestriction(input.userId)) return refuse('RESTRICTED', 'Your dashboard access is restricted.', 403);
    if (input.action === 'search') return await search(input);
    if (input.action === 'list') return await list(input.userId);
    if (input.action === 'add') return await add(input);
    return await remove(input);
  } catch (error) {
    if (error instanceof AppError && error.expose && error.statusCode < 500)
      return refuse(error.code, error.message, error.statusCode);
    return answer({ status: 'unavailable', error: 'Market alerts are temporarily unavailable.' }, 503);
  }
}
