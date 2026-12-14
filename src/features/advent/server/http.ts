import '../../../lib/assert-server';
import { getServerEnv } from '../../../config/env';
import { AppError } from '../../../lib/errors';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { assertSameOrigin, json } from '../../../server/http';
import { currentSession } from '../../auth/server/session';
import type { DashboardSession } from '../../auth/server/session-store';
import { getLinkedPlayer } from '../../player/server/linked-player';
import { itemImage } from '../../player/item-image';
import { deliveryAvailable } from '../../seasons/server/delivery-gateway';
import { ADVENT_GIFTS, adventStatus, doorOpensAt } from '../calendar';
import type { AdventClaimState, AdventView } from '../model';
import { claimDoor, confirmReceived, memberClaims } from './claims';
import { lastDoorReminderOn, setLastDoorReminder } from './last-door';

const VIEWS = new Set(['public', 'member']);

async function limited(key: string, limit: number) {
  const result = await checkRateLimit(key, { limit, windowMs: 60_000 });
  if (result.allowed) return null;
  return json(
    { ok: false, error: 'Too many requests. Try again shortly.', code: 'RATE_LIMITED' },
    result.storageUnavailable ? 503 : 429,
    { 'Retry-After': String(Math.max(1, result.retryAfter)) },
  );
}

/** The calendar as anyone may see it: a door's gift is only revealed once the door has opened. */
export function adventView(claims: Record<number, AdventClaimState> = {}, now = Date.now()): AdventView {
  const status = adventStatus(now);
  return {
    ok: true,
    year: status.year,
    phase: status.phase,
    startsAt: status.startsAt,
    endsAt: status.endsAt,
    opened: status.opened,
    nextDay: status.nextDay,
    nextOpensAt: status.nextOpensAt,
    enabled: getServerEnv().ADVENT_CALENDAR,
    deliveryReady: deliveryAvailable(),
    doors: ADVENT_GIFTS.map((gift) => {
      const open = gift.day <= status.opened && status.phase !== 'upcoming';
      return {
        day: gift.day,
        opensAt: doorOpensAt(status.year, gift.day),
        open,
        gift: open
          ? {
              itemId: gift.itemId,
              name: gift.name,
              quantity: gift.quantity,
              image: itemImage({ template_id: gift.itemId }),
            }
          : null,
        claim: claims[gift.day] ?? null,
      };
    }),
  };
}

/** The member's own character, checked freshly through the Discord adapter. Never taken from the request. */
async function linkedCharacter(session: DashboardSession) {
  const linked = await getLinkedPlayer(
    {
      guildId: session.guildId,
      channelId: 'dashboard',
      userId: session.user.id,
      username: session.user.username,
      roleIds: session.roleIds ?? [],
      interactionId: `advent-${Date.now()}`,
      commandName: 'portal',
    },
    { timeout: 5000 },
  ).catch(() => null);
  if (!linked) return null;
  const pawnId = linked.pawnId == null ? '' : String(linked.pawnId);
  return { linked: Boolean(linked.linked) && /^\d{1,20}$/.test(pawnId), pawnId, onlineStatus: linked.onlineStatus };
}

/**
 * `GET /api/v2/advent?view=public|member`. `public` needs no sign-in (the bot's /advent reads it) and shows only
 * opened doors' gifts. `member` adds the member's own claims, read from the dashboard's records only.
 */
export async function adventApi(request: Request): Promise<Response> {
  const view = new URL(request.url).searchParams.get('view') ?? 'public';
  if (!VIEWS.has(view)) throw new AppError('Invalid view.', 400, 'INVALID_QUERY', true);
  if (view === 'public') return json(adventView());
  const session = await currentSession();
  if (!session) throw new AppError('Sign in to open the advent calendar.', 401, 'UNAUTHORIZED', true);
  const blocked = await limited(`advent:view:${session.user.id}`, 60);
  if (blocked) return blocked;
  const claims = await memberClaims(session.user.id).catch(() => null);
  if (!claims)
    return json({ ok: false, error: 'The advent calendar is temporarily unavailable.', code: 'UNAVAILABLE' }, 503);
  const reminder = await lastDoorReminderOn(session.user.id).catch(() => true);
  return json({ ...adventView(claims), lastDoorReminder: reminder });
}

/**
 * `POST /api/v2/advent` `{ action: "open", day }`: open a door and claim its gift for the member's own character.
 * `{ action: "received", day }`: the member says an unconfirmed gift arrived; only the shown state changes.
 * `{ action: "reminder", on }`: turn the December 24 last door reminder DM on or off for the member.
 */
export async function adventMutation(request: Request): Promise<Response> {
  assertSameOrigin(request);
  const session = await currentSession();
  if (!session) throw new AppError('Sign in to open the advent calendar.', 401, 'UNAUTHORIZED', true);
  if (!getServerEnv().ADVENT_CALENDAR)
    throw new AppError('The advent calendar is turned off on this server.', 403, 'ADVENT_DISABLED', true);
  const blocked = await limited(`advent:open:${session.user.id}`, 10);
  if (blocked) return blocked;
  const body: unknown = await request.json().catch(() => null);
  const action = body && typeof body === 'object' ? (body as Record<string, unknown>) : {};
  if (action.action === 'reminder') {
    if (typeof action.on !== 'boolean') throw new AppError('Invalid request.', 400, 'INVALID_REQUEST', true);
    return json({ ok: true, lastDoorReminder: await setLastDoorReminder(session.user.id, action.on) });
  }
  if (
    (action.action !== 'open' && action.action !== 'received') ||
    typeof action.day !== 'number' ||
    !Number.isInteger(action.day)
  )
    throw new AppError('Invalid request.', 400, 'INVALID_REQUEST', true);
  if (action.action === 'received')
    return json({ ok: true, day: action.day, state: await confirmReceived(session.user.id, action.day) });
  const character = await linkedCharacter(session);
  if (!character)
    return json({ ok: false, error: 'The advent calendar is temporarily unavailable.', code: 'UNAVAILABLE' }, 503);
  if (!character.linked) throw new AppError('Link your character before opening a door.', 409, 'NOT_LINKED', true);
  const state = await claimDoor(session.user.id, action.day, character);
  return json({ ok: true, day: action.day, state });
}
