import '../../../lib/assert-server';
import { z } from 'zod';
import { getServerEnv } from '../../../config/env';
import { AppError } from '../../../lib/errors';
import { NextResponse } from '../../../server/pages-api';
import type { BankMember } from '../../bank/server/service';
import {
  cancelBountyFor,
  claimAllBountiesFor,
  loadActiveBountyList,
  loadBountyBoard,
  postBountyFor,
  searchBountyTargets,
} from '../../bounties/server/service';
import { readRestriction } from '../../staff/server/store';
import { refuseBotRequest } from './auth';
import type { PublicBounty } from '../../bounties/model';

/**
 * The bounty as the bot's contract has it (`tests/fixtures/bot-api/bounties.json`). The website's history fields
 * (#127, `endedAt`, `endReason`) are left out so the bot's answer stays byte-for-byte what its client expects.
 */
function discordBounty({ endedAt: _endedAt, endReason: _endReason, ...bounty }: PublicBounty) {
  return bounty;
}

/**
 * The bounty board from Discord (`POST /api/v1/bot/bounties`): the bot's `/bounty board|mine|post|cancel|collect` and the
 * target autocomplete. The bot names only the Discord member who ran the command; the bank vault is keyed by the same
 * Discord user ID as on the dashboard and the character comes from a fresh Discord adapter link check. Every rule of
 * the website applies unchanged (`BANK_ENABLED`, escrow, the strict claim rules, the same per-member limits). Staff
 * take-downs stay on the website (admin step-up).
 */
const SNOWFLAKE = /^\d{15,25}$/;
const member = {
  userId: z.string().regex(SNOWFLAKE),
  guildId: z.string().regex(SNOWFLAKE),
  username: z.string().max(100).default(''),
  roles: z.array(z.string().regex(SNOWFLAKE)).max(50).default([]),
};
const id = z.string().regex(/^bt_[a-f0-9]{32}$/);
const schema = z.union([
  // The public board message: no member asks for it, so none is named.
  z.object({ guildId: member.guildId, action: z.literal('board') }).strict(),
  z.object({ ...member, action: z.literal('view') }).strict(),
  z.object({ ...member, action: z.literal('mine') }).strict(),
  z.object({ ...member, action: z.literal('targets'), query: z.string().max(64) }).strict(),
  z
    .object({
      ...member,
      action: z.literal('post'),
      targetName: z.string().min(1).max(64),
      amount: z.string().regex(/^[1-9]\d{0,12}$/),
      idempotencyKey: z.string().regex(/^[A-Za-z0-9_.-]{8,64}$/),
    })
    .strict(),
  z.object({ ...member, action: z.literal('cancel'), id }).strict(),
  z.object({ ...member, action: z.literal('collect') }).strict(),
]);

/** Bounties shown in Discord; the website shows them all. */
const DISCORD_ROWS = 10;
/** Lines on the public board message. */
const BOARD_ROWS = 25;
/** The member's own bounties in `/bounty mine`, running ones and history together. */
const DISCORD_OWN_ROWS = 15;

function answer(body: Record<string, unknown>, status = 200) {
  return NextResponse.json({ ok: status === 200, apiVersion: '1', ...body }, { status });
}

function boardUrl(): string | null {
  const appUrl = getServerEnv().APP_URL;
  return appUrl ? new URL('/pvp?tab=bounties', appUrl).toString() : null;
}

export async function POST(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:bounties', limit: 240 });
  if (refused) return refused;
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return answer({ status: 'invalid', error: 'Invalid bounty request.' }, 400);
  const input = parsed.data;
  const guildId = getServerEnv().DISCORD_GUILD_ID;
  if (!guildId || input.guildId !== guildId)
    return answer(
      { status: 'refused', code: 'WRONG_GUILD', error: 'The bounty board is only open on the community server.' },
      403,
    );
  try {
    if (input.action === 'board') {
      const board = await loadActiveBountyList();
      return answer({ status: 'ok', board: board.slice(0, BOARD_ROWS), total: board.length, url: boardUrl() });
    }
    if (await readRestriction(input.userId))
      return answer({ status: 'refused', code: 'RESTRICTED', error: 'Your dashboard access is restricted.' }, 403);
    const who: BankMember = {
      id: input.userId,
      username: input.username || undefined,
      guildId,
      roleIds: input.roles,
      source: 'discord',
    };
    const name = (input.username || 'A member').slice(0, 64);
    switch (input.action) {
      case 'view': {
        const board = await loadBountyBoard(who, false);
        return answer({
          status: 'ok',
          bankOpen: board.bankOpen,
          linked: board.linked,
          board: board.board.slice(0, DISCORD_ROWS).map(discordBounty),
          mine: board.mine
            .filter((row) => row.state === 'open' || row.state === 'won')
            .slice(0, DISCORD_ROWS)
            .map(discordBounty),
          limits: board.limits,
          url: boardUrl(),
        });
      }
      case 'mine': {
        const board = await loadBountyBoard(who, false);
        // Own bounties keep how and when they ended: only their poster ever receives this list.
        return answer({
          status: 'ok',
          bounties: board.mine.slice(0, DISCORD_OWN_ROWS),
          total: board.mine.length,
          url: boardUrl(),
        });
      }
      case 'targets':
        return answer({ status: 'ok', targets: await searchBountyTargets(who, input.query) });
      case 'post':
        return answer({ status: 'ok', bounty: discordBounty(await postBountyFor(who, name, input)), url: boardUrl() });
      case 'cancel':
        return answer({
          status: 'ok',
          bounty: discordBounty(await cancelBountyFor(who, input.id, false)),
          url: boardUrl(),
        });
      case 'collect': {
        const { claimed, refused } = await claimAllBountiesFor(who, name);
        return answer({ status: 'ok', claimed: claimed.map(discordBounty), refused, url: boardUrl() });
      }
    }
  } catch (error) {
    if (error instanceof AppError && error.expose && error.statusCode < 500)
      return answer({ status: 'refused', code: error.code, error: error.message }, error.statusCode);
    if (error instanceof AppError && error.expose)
      return answer({ status: 'unavailable', code: error.code, error: error.message }, 503);
    return answer({ status: 'unavailable', error: 'The bounty board is temporarily unavailable.' }, 503);
  }
}
