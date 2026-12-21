import '../../../lib/assert-server';
import { z } from 'zod';
import { getServerEnv } from '../../../config/env';
import { NextResponse } from '../../../server/pages-api';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { getLinkedPlayer } from '../../player/server/linked-player';
import { loadPlayerBases } from '../../player/server/handler';
import { buildPortalProfile } from '../../portal/view-model';
import { analyzeWater, type CareBase, type WaterAnalysis, type WaterSample } from '../../upkeep/care';
import { DEFAULT_WATER_ALERT_PERCENT, emptyUpkeep } from '../../upkeep/model';
import { careBases } from '../../upkeep/server/care-bases';
import { readUpkeep, type UpkeepOwner } from '../../upkeep/server/store';
import { readUpkeepSnapshot, saveUpkeepSnapshot, snapshotIsCurrent } from '../../upkeep/server/watch';
import { readWaterSamples, recordWaterSample } from '../../upkeep/server/water-samples';
import { refuseBotRequest } from './auth';

/**
 * The member's own bases for the bot's `/base`: water, generator runtime and estimated time left, from the same
 * readings as the dashboard's Upkeep page (the background check's snapshot when it is current, otherwise a fresh read
 * that also becomes the snapshot). The bot asks only for the member who ran the command; the character comes from a
 * fresh Discord adapter link check, never from the bot. Base names and readings only: no ids, coordinates or contents.
 */
const querySchema = z
  .object({
    userId: z.string().regex(/^\d{15,25}$/),
    guildId: z.string().regex(/^\d{15,25}$/),
    username: z.string().max(100).default(''),
    roles: z
      .string()
      .max(50 * 26)
      .regex(/^(\d{15,25}(,\d{15,25})*)?$/)
      .default(''),
  })
  .strict();

export type BotBase = {
  name: string;
  owned: boolean;
  waterPercent: number | null;
  /** When the water is estimated to run dry, from observed use; null without enough history. */
  waterEmptyAt: string | null;
  /** When the water is estimated to reach the member's alert level. */
  waterAlertAt: string | null;
  waterAlertPercent: number;
  /** When the generator's reported fuel runs out. */
  generatorRunsOutAt: string | null;
};

/** Pure: when a base's water runs dry at the observed rate of use, or null without a known rate and level. */
export function waterEmptyAt(samples: WaterSample[] | null, analysis: WaterAnalysis | null): string | null {
  if (!samples?.length || !analysis?.usagePerHour || analysis.usagePerHour <= 0) return null;
  const last = [...samples]
    .filter((sample) => Number.isFinite(Date.parse(sample.t)) && typeof sample.percent === 'number')
    .sort((a, b) => Date.parse(a.t) - Date.parse(b.t))
    .at(-1);
  if (!last || typeof last.percent !== 'number' || last.percent <= 0) return null;
  return new Date(Date.parse(last.t) + (last.percent / analysis.usagePerHour) * 3_600_000).toISOString();
}

export function generatorRunsOutAt(base: Pick<CareBase, 'generatorSeconds'>, observedAt: string): string | null {
  if (base.generatorSeconds === null) return null;
  const observed = Date.parse(observedAt);
  if (!Number.isFinite(observed)) return null;
  return new Date(observed + base.generatorSeconds * 1000).toISOString();
}

function answer(body: Record<string, unknown>, status = 200) {
  return NextResponse.json({ ok: status === 200, apiVersion: '1', ...body }, { status });
}

export async function GET(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:bases', limit: 60 });
  if (refused) return refused;
  const url = new URL(req.url, 'http://local');
  const parsed = querySchema.safeParse(Object.fromEntries(url.searchParams));
  if (!parsed.success) return answer({ error: 'Send userId and guildId as Discord IDs.' }, 400);
  const { userId, guildId, username, roles } = parsed.data;
  // Each member gets a few lookups a minute, so one person cannot spend the Console budget for everyone.
  const limit = await checkRateLimit(`bot:v1:bases:${userId}`, { limit: 4, windowMs: 60_000 });
  if (!limit.allowed) return answer({ status: 'limited', retryAfter: limit.retryAfter }, 429);
  const now = Date.now();
  let linked;
  try {
    linked = await getLinkedPlayer(
      {
        guildId,
        channelId: 'discord',
        userId,
        username,
        roleIds: roles ? roles.split(',') : [],
        interactionId: `bot-base-${now}`,
        commandName: 'base',
      },
      { timeout: 6000 },
    );
  } catch {
    return answer({ status: 'unavailable' });
  }
  const player = linked.pawnId ?? linked.controllerId;
  if (!linked.linked || player == null || linked.controllerId == null) return answer({ status: 'unlinked' });
  const owner: UpkeepOwner = { userId, controller: String(linked.controllerId), player: String(player) };
  const snapshot = await readUpkeepSnapshot(userId).catch(() => null);
  let reading: { bases: CareBase[]; limited: boolean };
  let observedAt: string;
  let source: 'background' | 'live';
  if (snapshot && snapshotIsCurrent(snapshot, owner, now)) {
    reading = snapshot;
    observedAt = snapshot.observedAt;
    source = 'background';
  } else {
    try {
      const bases = await loadPlayerBases(String(player));
      const profile = buildPortalProfile({ ...linked, linked: true, details: { bases } });
      const fresh = careBases(profile);
      observedAt = new Date(now).toISOString();
      await saveUpkeepSnapshot(userId, { observedAt, ...owner, ...fresh }).catch(() => undefined);
      for (const base of fresh.bases)
        await recordWaterSample(owner, base.id, base.water.percent, now).catch(() => false);
      reading = fresh;
      source = 'live';
    } catch {
      return answer({ status: 'unavailable' });
    }
  }
  const record = await readUpkeep(owner).catch(() => emptyUpkeep());
  const thresholds = new Map(record.bases.map((base) => [base.baseId, base.waterAlertPercent]));
  const bases: BotBase[] = await Promise.all(
    reading.bases.map(async (base) => {
      const threshold = thresholds.get(base.id) ?? DEFAULT_WATER_ALERT_PERCENT;
      const samples = await readWaterSamples(owner, base.id, now).catch(() => null);
      const analysis = samples ? analyzeWater(samples, threshold) : null;
      return {
        name: base.name.slice(0, 120),
        owned: base.owned,
        waterPercent: base.water.percent === null ? null : Math.round(base.water.percent),
        waterEmptyAt: waterEmptyAt(samples, analysis),
        waterAlertAt: analysis?.projectedThresholdAt ?? null,
        waterAlertPercent: threshold,
        generatorRunsOutAt: generatorRunsOutAt(base, observedAt),
      };
    }),
  );
  return answer({
    status: 'ok',
    observedAt,
    source,
    limited: reading.limited,
    bases,
    url: new URL('/upkeep', getServerEnv().APP_URL ?? 'http://localhost:3000').toString(),
  });
}
