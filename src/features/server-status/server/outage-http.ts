import '../../../lib/assert-server';
import { json } from '../../../server/http';
import { spendReadBudget } from '../../../server/read-budget';
import { readOutageState } from './history';

/**
 * `GET /api/v2/status/outage`: the site-wide outage banner's state (#177). Public, because signed-out pages show the
 * banner too, and it says only whether the Console or the game server is down and since when: no component details,
 * names or errors. Served from a ten-second in-process cache behind the shared public read budget.
 */
export async function outageApi(): Promise<Response> {
  const budget = await spendReadBudget();
  if (!budget.allowed)
    return json({ ok: false, error: 'Too many requests. Try again shortly.' }, 429, {
      'Retry-After': String(Math.max(1, budget.retryAfter)),
    });
  const state = await readOutageState();
  return json({ ok: true, ...state }, 200, { 'Cache-Control': 'no-store' });
}
