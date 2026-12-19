'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { Card } from '../../../components/ui/card';
import { LocalTime } from '../../../components/ui/local-time';
import { useFormat } from '../../../lib/i18n/use-format';
import { pollResults, totalVotes, type CommunityPoll } from '../polls';

const fill = (text: string, ...values: Array<string | number>) =>
  text.replace(/\{(\d+)\}/g, (match, index: string) => String(values[Number(index)] ?? match));

/**
 * Community polls from Discord (bot #104) on the Community events page: each poll's question, every option with its
 * votes and share, who can vote, when it closes or closed, and a link to vote in Discord. Results show while a poll
 * is open too, as they do under the Discord post. Votes are cast in Discord only.
 */
export function CommunityPolls({ polls }: { polls: CommunityPoll[] }) {
  const fmt = useFormat();
  const tr = usePhrase();
  if (polls.length === 0)
    return (
      <p className="text-sm text-sand-400">
        <Phrase>{'No community polls yet. Staff start them in Discord with /poll.'}</Phrase>
      </p>
    );
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {polls.map((poll) => {
        const total = totalVotes(poll);
        const open = poll.status === 'open';
        return (
          <Card key={poll.id} aria-labelledby={`poll-${poll.id}`}>
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
              <h3 id={`poll-${poll.id}`} className="text-base font-semibold text-sand-100">
                {poll.question}
              </h3>
              <span
                className={`rounded-full border px-2 py-0.5 font-mono text-[0.6875rem] uppercase tracking-widest ${open ? 'border-spice-500/40 text-spice-300' : 'border-sand-200/10 text-sand-400'}`}
              >
                {open ? <Phrase>{'Open'}</Phrase> : <Phrase>{'Closed'}</Phrase>}
              </span>
            </div>
            <ul className="space-y-3">
              {pollResults(poll).map((option, index) => (
                <li key={index}>
                  <div className="mb-1 flex items-baseline justify-between gap-2 text-sm">
                    <span className={option.leading && !open ? 'font-semibold text-spice-300' : 'text-sand-200'}>
                      {option.leading && !open ? '🏆 ' : ''}
                      {option.label}
                    </span>
                    <span className="shrink-0 font-mono text-xs text-sand-400">
                      {fill(tr('{0} votes'), fmt.integer(option.votes))} · {fmt.percent(option.percent / 100)}
                    </span>
                  </div>
                  <div
                    role="meter"
                    aria-label={option.label}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(option.percent)}
                    aria-valuetext={fmt.percent(option.percent / 100)}
                    className="h-1.5 w-full overflow-hidden rounded-full bg-sand-200/10"
                  >
                    <div className="h-full rounded-full bg-spice-500" style={{ width: `${option.percent}%` }} />
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs text-sand-400">
              {fill(tr('{0} votes in total'), fmt.integer(total))}
              {' · '}
              {open ? <Phrase>{'Closes'}</Phrase> : <Phrase>{'Closed'}</Phrase>}{' '}
              <LocalTime value={open ? poll.endsAt : (poll.closedAt ?? poll.endsAt)} />
            </p>
            {poll.role ? (
              <p className="mt-1 text-xs text-sand-400">
                {fill(tr('Only members with the {0} role can vote.'), poll.role)}
              </p>
            ) : null}
            <p className="mt-3 text-sm">
              <a
                href={poll.url}
                target="_blank"
                rel="noreferrer"
                className="text-spice-300 underline-offset-4 hover:underline"
              >
                {open ? <Phrase>{'Vote in Discord'}</Phrase> : <Phrase>{'Open in Discord'}</Phrase>}
              </a>
              <span className="ml-2 font-mono text-xs text-sand-500">{fill(tr('Poll #{0}'), poll.id)}</span>
            </p>
          </Card>
        );
      })}
    </div>
  );
}
