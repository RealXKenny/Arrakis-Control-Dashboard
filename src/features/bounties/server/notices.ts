import '../../../lib/assert-server';
import { getServerEnv } from '../../../config/env';
import { readNotices } from './store';

const NOTICE_MS = 24 * 60 * 60_000;
const MAX_NOTICES = 50;

export type BountyNoticeItem = {
  id: string;
  kind: 'bounty';
  delivery: { mode: 'dm'; channelId: null };
  recipients: string[];
  title: string;
  text: string;
  startsAt: null;
  url: string;
  /** Structured values, so the bot can write the DM in the member's language. */
  bounty: { event: 'claimed' | 'expired' | 'cancelled'; target: string; amount: string };
};

const WORDING = {
  claimed: (target: string, amount: string) => [
    `Your bounty on ${target} was collected`,
    `${target} was killed. The ${amount} Solaris you put up were paid to the hunter.`,
  ],
  expired: (target: string, amount: string) => [
    `Your bounty on ${target} ran out`,
    `Nobody collected it, so the ${amount} Solaris went back into your player bank.`,
  ],
  cancelled: (target: string, amount: string) => [
    `Your bounty on ${target} was taken down`,
    `The ${amount} Solaris went back into your player bank.`,
  ],
} as const;

/** DMs telling posters what became of their bounty, for `/api/v1/bot/reminders`. The bot sends each `id` once. */
export async function bountyNoticeFeed(now = Date.now()): Promise<BountyNoticeItem[]> {
  const base = getServerEnv().APP_URL ?? 'http://localhost:3000';
  return (await readNotices(now, NOTICE_MS, MAX_NOTICES)).map((notice) => {
    const target = notice.target.slice(0, 64);
    const [title, text] = WORDING[notice.kind](target, BigInt(notice.amount).toLocaleString('en-US'));
    return {
      id: `bounty:${notice.id}:${notice.kind}`,
      kind: 'bounty',
      delivery: { mode: 'dm', channelId: null },
      recipients: [notice.owner],
      title,
      text,
      startsAt: null,
      url: new URL('/pvp?tab=bounties', base).toString(),
      bounty: { event: notice.kind, target, amount: notice.amount },
    };
  });
}
