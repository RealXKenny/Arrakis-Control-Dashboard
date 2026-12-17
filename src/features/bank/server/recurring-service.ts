import '../../../lib/assert-server';
import { randomBytes } from 'node:crypto';
import { getServerEnv } from '../../../config/env';
import { AppError } from '../../../lib/errors';
import { recordAudit } from '../../../lib/security/audit';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { spendReadBudget } from '../../../server/read-budget';
import { getDuneClient } from '../../../server/integrations/dune';
import type { DashboardSession } from '../../auth/server/session-store';
import { guildMemberId } from '../../guilds/member-identity';
import { memberRows } from '../../guilds/members';
import { requireGuildMember } from '../../guilds/server/member-access';
import { displayGuildName } from '../../guilds/server/guild-registry';
import type { InboxAlert } from '../../inbox/model';
import { formatIntegerIn } from '../../../lib/i18n/format';
import { startGuildMove } from '../guild/moves';
import {
  RECURRING_ALERT_MS,
  RECURRING_SKIP_TEXT,
  publicRecurring,
  type PublicRecurring,
  type RecurringEvery,
} from '../recurring/model';
import {
  acceptRecurring,
  cancelRecurring,
  createGuildRecurring,
  createMemberRecurring,
  pauseRecurring,
  resumeRecurring,
  tickRecurring,
  type GuildPayment,
  type RecurringDeps,
  type RecurringTickResult,
} from '../recurring/service';
import { guildBankDeps } from './guild-service';
import { recurringStore } from './recurring-store';
import { toBankError } from './service';
import { newTradeCode, party } from './trade-service';
import { vaultStore } from './vault-store';

/**
 * Recurring bank transfers (#167) for the website and the `bank-recurring` worker. Accounts come from the session
 * (`party`), guild membership from a fresh roster read (`requireGuildMember`), the recipient only from the share code.
 * Payments are made by the worker alone, never from a page request, so a slow page can never pay twice.
 */

/** A guild payment is an ordinary guild bank deposit, so it shows in the guild's log like any other. */
async function payGuild(order: Parameters<RecurringDeps['payGuild']>[0], key: string): Promise<GuildPayment> {
  if (order.target.type !== 'guild') throw new Error('Not a guild transfer');
  const move = await startGuildMove(guildBankDeps(), {
    guildId: order.target.guildId,
    kind: 'deposit',
    member: order.payer.owner,
    memberName: order.payer.name,
    actor: order.payer.owner,
    actorName: order.payer.name,
    idempotencyKey: key,
    note: order.note ? `Recurring: ${order.note}` : 'Recurring transfer',
    asset: 'solaris',
    amount: order.amount,
  });
  if (move.state === 'completed') return { outcome: 'paid' };
  if (move.state !== 'failed') return { outcome: 'busy' };
  return {
    outcome: 'skipped',
    reason: move.failureCode === 'INSUFFICIENT_BANK_FUNDS' ? 'INSUFFICIENT_FUNDS' : 'RECEIVER_LIMIT',
  };
}

/** Whether the payer is still on the guild roster; null when the roster cannot be read now (the payment waits). */
async function onGuildRoster(guildId: string, memberId: string): Promise<boolean | null> {
  try {
    if (!(await spendReadBudget()).allowed) return null;
    const roster = await getDuneClient().request('GET', `/api/guilds/${encodeURIComponent(guildId)}/members`, {
      retryRead: false,
    });
    return memberRows(roster).some((row) => guildMemberId(row) === memberId);
  } catch {
    return null;
  }
}

export function recurringDeps(): RecurringDeps {
  return {
    store: recurringStore,
    memberVault: (owner, op) => vaultStore.apply(owner, op),
    payGuild,
    onGuildRoster,
    now: () => Date.now(),
    newId: () => `rt_${randomBytes(16).toString('hex')}`,
    newCode: newTradeCode,
    audit: (event) => void recordAudit(event),
  };
}

async function guard<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (error) {
    throw toBankError(error);
  }
}

function assertEnabled() {
  if (!getServerEnv().BANK_ENABLED)
    throw new AppError('The bank is closed. Deposits and withdrawals are not enabled.', 403, 'FEATURE_DISABLED', true);
}

async function limit(owner: string) {
  const result = await checkRateLimit(`bank-recurring:${owner}`, { limit: 20, windowMs: 60_000 });
  if (!result.allowed)
    throw new AppError(
      'You are going too fast. Try again in a moment.',
      result.storageUnavailable ? 503 : 429,
      'RATE_LIMITED',
      true,
    );
}

/** The member's recurring transfers, paying and receiving, newest first. Reading works while the bank is closed. */
export async function loadRecurring(session: DashboardSession): Promise<PublicRecurring[]> {
  const { owner } = party(session);
  return guard(async () => (await recurringStore.listFor(owner)).map((order) => publicRecurring(order, owner)));
}

export type RecurringAction =
  | { action: 'create'; target: 'member'; amount: string; every: RecurringEvery; note?: string }
  | { action: 'create'; target: 'guild'; guildId: string; amount: string; every: RecurringEvery; note?: string }
  | { action: 'accept'; code: string }
  | { action: 'pause' | 'resume' | 'cancel'; id: string };

/**
 * Set up, accept, pause, resume or cancel. Pausing and cancelling only stop payments, so they work while the bank is
 * closed; everything that can lead to a payment needs `BANK_ENABLED`.
 */
export async function actOnRecurring(session: DashboardSession, input: RecurringAction): Promise<PublicRecurring> {
  const payer = party(session);
  await limit(payer.owner);
  const deps = recurringDeps();
  if (input.action === 'create' || input.action === 'accept' || input.action === 'resume') assertEnabled();
  if (input.action === 'create' && input.target === 'guild') {
    if (!/^[a-zA-Z0-9_-]{1,128}$/.test(input.guildId))
      throw new AppError('Invalid guild ID.', 400, 'INVALID_GUILD_ID', true);
    if (!(await spendReadBudget()).allowed)
      throw new AppError('Guild verification is temporarily limited.', 429, 'RATE_LIMITED', true);
    const member = await requireGuildMember(session, input.guildId);
    if (!member.memberId)
      throw new AppError('Your character could not be verified.', 503, 'GUILD_VERIFICATION_UNAVAILABLE', true);
    const guildName = await displayGuildName(input.guildId, 'Your guild');
    const order = await guard(() =>
      createGuildRecurring(deps, {
        payer,
        guildId: input.guildId,
        guildName,
        memberId: member.memberId,
        amount: input.amount,
        every: input.every,
        note: input.note,
      }),
    );
    return publicRecurring(order, payer.owner);
  }
  const order = await guard(() => {
    switch (input.action) {
      case 'create':
        return createMemberRecurring(deps, { payer, amount: input.amount, every: input.every, note: input.note });
      case 'accept':
        return acceptRecurring(deps, { recipient: payer, code: input.code });
      case 'pause':
        return pauseRecurring(deps, { owner: payer.owner, id: input.id });
      case 'resume':
        return resumeRecurring(deps, { owner: payer.owner, id: input.id });
      case 'cancel':
        return cancelRecurring(deps, { owner: payer.owner, id: input.id });
    }
  });
  return publicRecurring(order, payer.owner);
}

/** Worker entry (`bank-recurring`): pays what is due. Nothing is paid while the bank is closed; dates missed then are not paid later. */
export async function tickRecurringNow(): Promise<RecurringTickResult | { skipped: 'bank-disabled' }> {
  if (!getServerEnv().BANK_ENABLED) return { skipped: 'bank-disabled' };
  return tickRecurring(recurringDeps());
}

export type RecurringInboxSource = { status: 'checked'; detail: string; alerts: InboxAlert[] };

/**
 * Inbox source: the member's own recurring payments that were skipped in the last seven days, so "a transfer that
 * cannot be paid is skipped and you are told" holds even when the member does not open the bank page. One alert per
 * skipped payment; a later payment is a new alert.
 */
export async function recurringInboxAlerts(session: DashboardSession, now = Date.now()): Promise<RecurringInboxSource> {
  const { owner } = party(session);
  const alerts: InboxAlert[] = [];
  for (const order of await recurringStore.listFor(owner)) {
    if (order.payer.owner !== owner) continue;
    const to = order.target.type === 'guild' ? order.target.guildName : (order.target.name ?? 'another member');
    for (const run of order.history) {
      if (run.outcome !== 'skipped' || now - run.at > RECURRING_ALERT_MS) continue;
      alerts.push({
        id: `recurring:${order.id}:${run.n}`,
        category: 'assets',
        priority: 'attention',
        mention: true,
        title: `Recurring transfer skipped: ${formatIntegerIn('en', order.amount)} Solaris to ${to}`.slice(0, 240),
        detail: (run.reason ? RECURRING_SKIP_TEXT[run.reason] : '').slice(0, 600),
        action: 'Open bank',
        href: '/bank',
      });
    }
  }
  return {
    status: 'checked',
    detail: 'Recurring bank transfers that could not be paid in the last seven days.',
    alerts,
  };
}
