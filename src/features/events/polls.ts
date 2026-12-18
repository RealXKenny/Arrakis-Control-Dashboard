/**
 * Community polls (bot #104). Staff run them in Discord with `/poll`; the bot owns the votes (PostgreSQL there) and
 * sends this dashboard a snapshot of each poll whenever its tally changes and when it closes
 * (`POST /api/v1/bot/polls`). The dashboard only shows those snapshots on the Community events page. Browser-safe.
 */
export interface CommunityPollOption {
  label: string;
  votes: number;
}

export interface CommunityPoll {
  /** The bot's poll number, shown under the Discord post as "Poll #7". */
  id: number;
  question: string;
  options: CommunityPollOption[];
  /** The role a member needs to vote, by name, or null when everyone can vote. */
  role: string | null;
  status: 'open' | 'closed';
  createdAt: string;
  endsAt: string;
  closedAt: string | null;
  /** The poll's Discord message. */
  url: string;
}

export interface PollOptionResult extends CommunityPollOption {
  /** Share of all votes, 0 to 100, rounded to one decimal. */
  percent: number;
  /** True for every option with the most votes, once at least one vote is in. */
  leading: boolean;
}

export function totalVotes(poll: Pick<CommunityPoll, 'options'>): number {
  return poll.options.reduce((sum, option) => sum + option.votes, 0);
}

/** Each option with its share of the vote and whether it leads (ties all lead). */
export function pollResults(poll: Pick<CommunityPoll, 'options'>): PollOptionResult[] {
  const total = totalVotes(poll);
  const most = Math.max(0, ...poll.options.map((option) => option.votes));
  return poll.options.map((option) => ({
    ...option,
    percent: total ? Math.round((option.votes / total) * 1000) / 10 : 0,
    leading: total > 0 && option.votes === most,
  }));
}

/** Open polls first, closing soonest first; then closed polls, most recently closed first. */
export function sortPolls(polls: readonly CommunityPoll[]): CommunityPoll[] {
  const time = (value: string | null) => (value ? Date.parse(value) : 0);
  return [...polls].sort((a, b) => {
    if (a.status !== b.status) return a.status === 'open' ? -1 : 1;
    if (a.status === 'open') return time(a.endsAt) - time(b.endsAt) || a.id - b.id;
    return time(b.closedAt ?? b.endsAt) - time(a.closedAt ?? a.endsAt) || b.id - a.id;
  });
}
