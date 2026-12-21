import '../../../lib/assert-server';
import { getServerEnv } from '../../../config/env';
import { AppError } from '../../../lib/errors';
import { recordAudit } from '../../../lib/security/audit';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { getLinkedPlayer } from '../../player/server/linked-player';
import { readRestriction, readSiteSettings } from '../../staff/server/store';
import { DEFAULT_LARGE_PAYMENT, payMember, paymentAmount, recoverPayments, type PaymentDeps } from '../pay/service';
import { paymentStore } from './payment-store';
import { toBankError, type BankMember } from './service';
import { vaultStore } from './vault-store';

function deps(): PaymentDeps {
  return {
    store: paymentStore,
    memberVault: (owner, op) => vaultStore.apply(owner, op),
    now: () => Date.now(),
    audit: (event) => void recordAudit(event),
  };
}

function assertEnabled() {
  if (!getServerEnv().BANK_ENABLED)
    throw new AppError('The bank is closed. Deposits and withdrawals are not enabled.', 403, 'FEATURE_DISABLED', true);
}

async function isLinked(sender: BankMember, recipientId: string): Promise<boolean> {
  const player = await getLinkedPlayer({
    guildId: sender.guildId,
    channelId: sender.source,
    userId: recipientId,
    roleIds: [],
    interactionId: `bank-pay-${Date.now()}`,
    commandName: 'bank',
  });
  return Boolean(player.linked && (player.pawnId ?? player.controllerId));
}

export type PayOutcome =
  | { confirm: { amount: string; threshold: string } }
  | { payment: { id: string; amount: string; recipientId: string; state: string; failureCode: string | null } };

export async function payFromBank(
  sender: BankMember,
  input: { recipientId: string; amount: string; note?: string; idempotencyKey: string; confirmed: boolean },
): Promise<PayOutcome> {
  assertEnabled();
  const limit = await checkRateLimit(`bank:pay:${sender.id}`, { limit: 10, windowMs: 60_000 });
  if (!limit.allowed) throw new AppError('You are going too fast. Try again in a moment.', 429, 'RATE_LIMITED', true);
  try {
    if (input.recipientId === sender.id) throw new AppError('You cannot pay yourself.', 409, 'PAY_SELF', true);
    const amount = paymentAmount(input.amount);
    if ((await readRestriction(input.recipientId)) || !(await isLinked(sender, input.recipientId)))
      throw new AppError('That member has not linked a game character.', 409, 'RECIPIENT_NOT_LINKED', true);
    const threshold = (await readSiteSettings()).largeTradeSolaris ?? DEFAULT_LARGE_PAYMENT;
    if (!input.confirmed && BigInt(amount) >= BigInt(threshold)) return { confirm: { amount, threshold } };
    const payment = await payMember(deps(), {
      payer: sender.id,
      recipient: input.recipientId,
      amount,
      note: input.note,
      idempotencyKey: input.idempotencyKey,
    });
    return {
      payment: {
        id: payment.id,
        amount: payment.amount,
        recipientId: payment.recipient,
        state: payment.state,
        failureCode: payment.failureCode ?? null,
      },
    };
  } catch (error) {
    throw toBankError(error);
  }
}

/** Worker entry: finishes interrupted payments. Money already reserved is settled even while the bank is closed. */
export function recoverPaymentsNow(): Promise<number> {
  return recoverPayments(deps());
}
