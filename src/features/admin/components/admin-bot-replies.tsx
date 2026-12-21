'use client';
import { Card } from '../../../components/ui/card';
import { StatusBadge } from '../../../components/ui/status-badge';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { useFormat } from '../../../lib/i18n/use-format';
import { REPLY_GOAL_SHARE, replyShareUnderOneSecond, type BotReplyTimes } from '../../bot/control';

const ms = (value: number | null) => (value === null ? '–' : `${value} ms`);

/**
 * Command reply times (#146) on the Discord bot page: how long commands took in the bot's last hour, measured by the
 * bot from when a command starts running until it finishes, against the goal of 95% within one second.
 */
export function BotReplyTimesCard({ replies }: { replies: BotReplyTimes | undefined }) {
  const fmt = useFormat();
  const phrase = usePhrase();
  const share = replies ? replyShareUnderOneSecond(replies) : null;
  return (
    <Card as="section" className="panel grid content-start gap-3 p-5" aria-labelledby="bot-replies-title">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="bot-replies-title" className="text-lg">
          <Phrase>{'Reply times'}</Phrase>
        </h2>
        {share !== null &&
          (share >= REPLY_GOAL_SHARE ? (
            <StatusBadge tone="success">
              <Phrase>{'On target'}</Phrase>
            </StatusBadge>
          ) : (
            <StatusBadge tone="warning">
              <Phrase>{'Below target'}</Phrase>
            </StatusBadge>
          ))}
      </div>
      <p className="text-sm text-sand-300">
        <Phrase>
          {
            'How long commands took over the bot’s last hour, from when a command starts running until it finishes. The goal is 95% within one second.'
          }
        </Phrase>
      </p>
      {!replies ? (
        <p className="text-sm text-sand-300">
          <Phrase>{'This bot version does not report reply times yet. Update the bot to see them.'}</Phrase>
        </p>
      ) : replies.count === 0 ? (
        <p className="text-sm text-sand-300">
          <Phrase>{'No commands were used in the last hour.'}</Phrase>
        </p>
      ) : (
        <>
          <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-sand-400">
                <Phrase>{'Within one second'}</Phrase>
              </dt>
              <dd className="text-sand-50">{fmt.percent(share, 1)}</dd>
            </div>
            <div>
              <dt className="text-sand-400">
                <Phrase>{'Median'}</Phrase>
              </dt>
              <dd className="text-sand-50">{ms(replies.p50Ms)}</dd>
            </div>
            <div>
              <dt className="text-sand-400">
                <Phrase>{'95th percentile'}</Phrase>
              </dt>
              <dd className="text-sand-50">{ms(replies.p95Ms)}</dd>
            </div>
          </dl>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">{phrase('Most used commands in the last hour')}</caption>
              <thead className="text-xs text-sand-400">
                <tr>
                  <th scope="col" className="py-1 pr-3 font-normal">
                    <Phrase>{'Command'}</Phrase>
                  </th>
                  <th scope="col" className="py-1 pr-3 text-right font-normal">
                    <Phrase>{'Uses'}</Phrase>
                  </th>
                  <th scope="col" className="py-1 pr-3 text-right font-normal">
                    <Phrase>{'Median'}</Phrase>
                  </th>
                  <th scope="col" className="py-1 pr-3 text-right font-normal">
                    <Phrase>{'95th percentile'}</Phrase>
                  </th>
                  <th scope="col" className="py-1 text-right font-normal">
                    <Phrase>{'Within one second'}</Phrase>
                  </th>
                </tr>
              </thead>
              <tbody>
                {replies.commands.map((command) => {
                  const commandShare = replyShareUnderOneSecond(command);
                  return (
                    <tr key={command.name} className="border-t border-sand-200/10">
                      <th scope="row" className="py-1 pr-3 font-mono font-normal text-sand-50">
                        {command.name === 'other' ? phrase('Other commands') : `/${command.name}`}
                      </th>
                      <td className="py-1 pr-3 text-right">{fmt.integer(command.count)}</td>
                      <td className="py-1 pr-3 text-right">{ms(command.p50Ms)}</td>
                      <td className="py-1 pr-3 text-right">{ms(command.p95Ms)}</td>
                      <td
                        className={`py-1 text-right ${commandShare !== null && commandShare < REPLY_GOAL_SHARE ? 'text-status-warn' : ''}`}
                      >
                        {fmt.percent(commandShare, 0)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </Card>
  );
}
