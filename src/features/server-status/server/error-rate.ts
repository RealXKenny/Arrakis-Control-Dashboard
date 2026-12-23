import '../../../lib/assert-server';
import { getServerEnv } from '../../../config/env';
import { createLogger } from '../../../lib/logger';
import { metricsSnapshot } from '../../../lib/metrics/registry';
import { discordBotRequest } from '../../../server/integrations/discord-bot';
import { checkErrorRate, type ErrorRateState, type RequestTotals } from '../error-rate';

const log = createLogger('STATUS');
let state: ErrorRateState = { samples: [], alerting: false };

/** Requests this instance has answered since it started, and how many ended in a server error. */
function requestTotals(at: number): RequestTotals {
  let requests = 0;
  let failed = 0;
  for (const counter of metricsSnapshot().counters) {
    if (counter.name !== 'arrakis_http_requests_total') continue;
    requests += counter.value;
    if (counter.labels.status === '5xx') failed += counter.value;
  }
  return { at, requests, failed };
}

/** A direct message to each configured owner. A failed message is logged and never fails the status check. */
async function tellOwners(content: string): Promise<void> {
  const env = getServerEnv();
  if (!env.DISCORD_BOT_TOKEN) return;
  const owners = (env.OWNER_DISCORD_USER_IDS ?? '')
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean);
  for (const id of owners) {
    try {
      const opened = await discordBotRequest('/users/@me/channels', 'POST', { recipient_id: id });
      if (!opened.ok) throw new Error(`Discord answered ${opened.status}`);
      const channel = (await opened.json()) as { id: string };
      const sent = await discordBotRequest(`/channels/${encodeURIComponent(channel.id)}/messages`, 'POST', {
        content,
        allowed_mentions: { parse: [] },
      });
      if (!sent.ok) throw new Error(`Discord answered ${sent.status}`);
    } catch (error) {
      log.warn('Could not message an owner about the request error rate.', {
        reason: error instanceof Error ? error.message : 'unknown',
      });
    }
  }
}

/** One minute's check for the status worker. True while the alert is on. */
export async function checkRequestErrors(now = Date.now()): Promise<boolean> {
  const result = checkErrorRate(state, requestTotals(now));
  state = result.state;
  if (result.changed === 'on') {
    log.warn('The share of failing requests rose.', { percent: result.percent });
    await tellOwners(`Arrakis Control dashboard: ${result.percent}% of requests failed in the last 5 minutes.`);
  } else if (result.changed === 'off') {
    log.info('The share of failing requests is back to normal.', { percent: result.percent });
    await tellOwners('Arrakis Control dashboard: the share of failing requests is back to normal.');
  }
  return state.alerting;
}
