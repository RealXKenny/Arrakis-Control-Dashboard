/** Practice cases for new moderators (roadmap d297). Made-up members; nothing here touches real cases. */
export const PRACTICE_CASES = [
  {
    id: 'spam',
    report: 'A new member posted the same server invite in five channels within a minute.',
    best: 'confirmed',
    why: 'Repeated advertising is clear from the messages themselves. Confirm, remove the messages and give the first step on your ladder.',
  },
  {
    id: 'argument',
    report: 'A player says another player was rude to them after losing a fight, and sends one cropped screenshot.',
    best: 'dismissed',
    why: 'One cropped message is not enough context. Dismiss or ask for the full conversation before acting.',
  },
  {
    id: 'slur',
    report: 'Two members report the same slur in live chat, and the chat log shows it.',
    best: 'confirmed',
    why: 'The log is independent evidence and slurs are never acceptable. Confirm and record the exact message.',
  },
  {
    id: 'trade',
    report: 'A buyer says a seller never delivered. No trade record or message is attached.',
    best: 'dismissed',
    why: 'There is nothing to check yet. Ask for the trade record; do not punish on a claim alone.',
  },
] as const;
